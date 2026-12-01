// Public roles are fixed here; a delivery cannot declare extra roles for itself.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const runtime=require('./proschi-runtime.json');
const {parse}=require('parse5');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-src 'self'";
function walk(root){
 const files=new Map();
 function visit(dir){for(const name of fs.readdirSync(dir)){
  const p=path.join(dir,name),stat=fs.lstatSync(p);
  if(stat.isSymbolicLink())throw Error('Symlink is not a public file: '+p);
  if(stat.isDirectory())visit(p);
  else if(stat.isFile())files.set(path.relative(root,p).split(path.sep).join('/'),fs.readFileSync(p));
  else throw Error('Unsupported public file: '+p);
 }}
 if(fs.lstatSync(root).isSymbolicLink())throw Error('Symlink public root');
 visit(root);return files;
}
function resolveDependency(files,source,ref,{externalLink=false,tool}={}){
 ref=ref.trim().replace(/&amp;/g,'&');
 if(!ref||ref.startsWith('#'))return;
 if(tool==='ua'&&/^\/?app\/?(?:[?#].*)?$/.test(ref))return;
 if(/^(?:data:|blob:)/i.test(ref))return;
 if(/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref)){
  if(externalLink&&/^(?:https?:|mailto:)/i.test(ref))return;
  throw Error('External runtime asset or unsafe URL: '+source+' → '+ref);
 }
 let pathname;
 try{pathname=decodeURIComponent(ref.split(/[?#]/)[0]);}catch{throw Error('Invalid public URL: '+ref);}
 if(pathname.includes('\\')||pathname.includes('\0'))throw Error('Unsafe public URL: '+ref);
 const dest=path.posix.normalize(pathname.startsWith('/')?pathname.slice(1):path.posix.join(path.posix.dirname(source),pathname));
 if(dest==='..'||dest.startsWith('../'))throw Error('Dependency outside public/: '+source+' → '+ref);
 const target=files.has(dest)?dest:path.posix.join(dest,'index.html');
 if(!files.has(target))throw Error('Missing public dependency: '+source+' → '+ref);
}
function checkDependencies(files,tool){
 for(const [name,data] of files){
  const text=data.toString('utf8');
  if(tool==='ua'&&name.startsWith('project/')||tool==='codeboarding'&&name.startsWith('source/'))continue;
  const css=[];
  if(/\.(html|svg)$/.test(name)){
   function visit(node){
    const type=node.tagName,attrs=Object.fromEntries((node.attrs||[]).map(a=>[a.name,a.value]));
    if(type==='base')throw Error('Public base URL overrides are unsupported');
    if(Object.hasOwn(attrs,'srcset')||Object.hasOwn(attrs,'srcdoc'))throw Error('Use explicit local src assets, not srcset/srcdoc: '+name);
    if(attrs.style)css.push(attrs.style);
    if(type==='style')css.push((node.childNodes||[]).map(n=>n.value||'').join(''));
    if(!(type==='link'&&attrs.rel==='canonical'))for(const key of ['src','href','poster'])if(attrs[key]!==undefined){
     const ref=attrs[key];resolveDependency(files,name,tool==='ua'&&name.startsWith('viewer/dist/')&&ref.startsWith('/')?'/viewer/dist'+ref:ref,{externalLink:type==='a',tool});
    }
    for(const child of node.childNodes||[])visit(child);
   }visit(parse(text));
  }
  if(name.endsWith('.md'))for(const m of text.matchAll(/(!?)\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)/g))resolveDependency(files,name,m[2],{externalLink:!m[1],tool});
  if(name.endsWith('.css'))css.push(text);
  for(const styles of css){
   const rules=styles.replace(/\/\*[\s\S]*?\*\//g,'');
   for(const m of rules.matchAll(/url\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|([^)\s]+))\s*\)/g))resolveDependency(files,name,m[1]??m[2]??m[3]);
   for(const m of rules.matchAll(/@import\s+["']([^"']+)["']/g))resolveDependency(files,name,m[1]);
  }
  if(name.endsWith('.proschi'))for(const m of text.matchAll(/^\s*import\s+["']([^"']+)["']/gm))resolveDependency(files,name,m[1]);
 }
}
function privateHashes(root){
 const hashes=new Set();
 for(const dir of ['internal','reviews']){
  const base=path.join(root,dir);if(!fs.existsSync(base))continue;
  function visit(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){
   const f=path.join(p,e.name);if(e.isSymbolicLink())continue;
   if(e.isDirectory()){if(e.name!=='snapshot')visit(f);}
   else if(e.isFile()){
    const role=path.relative(base,f).split(path.sep).join('/');
    if(dir==='reviews'||role==='architecture-model.md'||role==='review-receipt.md'||role.startsWith('investigations/'))hashes.add(sha(fs.readFileSync(f)));
   }
  }}visit(base);
 }
 return hashes;
}
function check(root){
 root=path.resolve(root);
 const files=walk(path.join(root,'public')),privateContent=privateHashes(root);
 for(const name of ['index.html','README.md'])if(!files.has(name))throw Error('Missing public entry/setup: '+name);
 if(files.has('viewer/bin/viewer.mjs')||files.has('native/.codeboarding-render.json')){
  for(const [name,data] of files)if(privateContent.has(sha(data)))throw Error('Rejected authoring content in public/: '+name);
  const native=require('./native-adapters.cjs').inspect(files,sha);
  checkDependencies(files,native.tool);
  const inventory=[...files].map(([name,data])=>[name,sha(data)]).sort(([a],[b])=>a.localeCompare(b));
  return {...native,files,inventory,hash:sha(JSON.stringify(inventory))};
 }
 if(![...files.keys()].some(p=>p.endsWith('.proschi')))throw Error('Missing Proschi diagram');
 for(const [relative,expected] of Object.entries(runtime.files)){
  const name='viewer/'+relative;
  if(!files.has(name))throw Error('Missing native asset: '+name);
  if(sha(files.get(name))!==expected)throw Error('Native asset differs from pinned viewer: '+name);
 }
 for(const [name,data] of files){
  if(privateContent.has(sha(data)))throw Error('Rejected authoring content in public/: '+name);
  if(['index.html','README.md'].includes(name)||Object.hasOwn(runtime.files,name.replace(/^viewer\//,''))&&name.startsWith('viewer/'))continue;
  if(!/^(?:[\w.-]+\/)*[\w.-]+\.(?:proschi|svg)$/.test(name)||/^(?:internal|reviews)\//.test(name))throw Error('Unexpected public file: '+name);
 }
 checkDependencies(files);
 const inventory=[...files].map(([name,data])=>[name,sha(data)]).sort(([a],[b])=>a.localeCompare(b));
 return {tool:'proschi',runtime:runtime.identity,hash:sha(JSON.stringify(inventory)),inventory,files};
}
function freeze(root){return check(root);}
function markdown(text){
 // Escape raw HTML first; Markdown supplies only ordinary links and headings.
 const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 return '<!doctype html><meta charset="utf-8"><style>body{font:18px system-ui;line-height:1.5;max-width:900px;margin:40px auto;padding:0 20px}</style>'+escape(text).replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,'<a href="$2">$1</a>').replace(/\n/g,'<br>');
}
function sourceHtml(name,data){
 const escape=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const lines=escape(data.toString('utf8')).split('\n');
 return '<!doctype html><meta charset="utf-8"><title>'+escape(name)+'</title><style>body{margin:20px;font:16px system-ui}pre{font:14px/1.6 monospace}.line{display:block;min-height:1.6em}.selected{background:#fff0a8}</style><h1>'+escape(name)+'</h1><pre>'+lines.map((line,i)=>'<span class="line" id="L'+(i+1)+'">'+(i+1)+' '+line+'</span>').join('')+'</pre><script>function focusRange(){document.querySelectorAll(".selected").forEach(e=>e.classList.remove("selected"));const m=location.hash.match(/^#L(\\d+)(?:-L(\\d+))?$/);if(!m)return;const start=Number(m[1]),end=Math.min(Number(m[2]||m[1]),'+lines.length+');for(let n=start;n<=end;n++)document.getElementById("L"+n)?.classList.add("selected");document.getElementById("L"+start)?.scrollIntoView({block:"center"});}focusRange();addEventListener("hashchange",focusRange);</script>';
}
async function serve(snapshot,log=()=>{}){
 if(snapshot.tool==='ua')return require('./native-adapters.cjs').serveUA(snapshot,{CSP,markdown,log});
 const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.ico':'image/x-icon','.proschi':'text/plain'};
 const server=http.createServer((req,res)=>{
  let name;
  try{
   const url=new URL(req.url,'http://public');name=decodeURIComponent(url.pathname).replace(/^\/+/, '')||'index.html';
   if(name.includes('\\')||name.split('/').includes('..'))throw Error('unsafe');
   if(!snapshot.files.has(name))name=path.posix.join(name,'index.html');
   if(!snapshot.files.has(name))throw Error('missing');
   const ext=path.extname(name),data=snapshot.files.get(name);
   const source=snapshot.tool==='codeboarding'&&name.startsWith('source/');
   res.writeHead(200,{'Content-Type':ext==='.md'||source?'text/html; charset=utf-8':mime[ext]||'application/octet-stream','Content-Security-Policy':snapshot.tool==='codeboarding'?CSP.replace("script-src 'self'","script-src 'self' 'unsafe-inline'"):CSP,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
   res.end(source?sourceHtml(name,data):ext==='.md'?markdown(data.toString('utf8')):data);log({status:200,file:name,url:req.url});
  }catch{res.writeHead(404);res.end('Not found');log({status:404,url:req.url});}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const origin='http://127.0.0.1:'+server.address().port;
 return {origin,url:origin+'/index.html',close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})};
}
module.exports={check,freeze,serve,sha,CSP,walk};
