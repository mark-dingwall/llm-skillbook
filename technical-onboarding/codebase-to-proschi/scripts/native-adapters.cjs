const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const uaRuntime=require('./ua-runtime.json'),cbAssets=require('./codeboarding-assets.json');
function sourcePath(value){
 if(typeof value!=='string'||!value||value.includes('\\')||value.includes('\0')||path.posix.isAbsolute(value)||value.split('/').includes('..')||path.posix.normalize(value)!==value)throw Error('Unsafe source path: '+value);
 return value;
}
function json(files,name){if(!files.has(name))throw Error('Missing native data: '+name);return JSON.parse(files.get(name));}
function checkSpan(files,name,span){
 if(span===undefined)return;
 const count=files.get(name)?.toString('utf8').split(/\r\n|\n|\r/).length;
 if(!Array.isArray(span)||span.length!==2||!span.every(Number.isInteger)||span[0]<1||span[1]<span[0]||span[1]>count)throw Error('Invalid source/lesson span: '+name);
}
function inspect(files,sha){
 const allowed=new Set(['index.html','README.md']);let tool,runtime,graphDir;
 if(files.has('viewer/bin/viewer.mjs')){
  tool='ua';runtime=uaRuntime.identity;
  for(const [name,hash] of Object.entries(uaRuntime.files)){
   const key='viewer/'+name;if(!files.has(key)||sha(files.get(key))!==hash)throw Error('Missing/modified native UA runtime: '+key);allowed.add(key);
  }
  graphDir=['project/.understand-anything','project/.ua'].find(d=>files.has(d+'/knowledge-graph.json'));
  if(!graphDir)throw Error('Missing UA knowledge graph');
  const graph=json(files,graphDir+'/knowledge-graph.json');
  if(!Array.isArray(graph.nodes)||!Array.isArray(graph.edges))throw Error('Invalid native UA graph');
  const sources=new Set();
  for(const node of graph.nodes){if(node.filePath===undefined)continue;const key='project/'+sourcePath(node.filePath);sources.add(node.filePath);if(!files.has(key))throw Error('Missing graph source: '+key);allowed.add(key);checkSpan(files,key,node.lineRange);}
  for(const name of ['knowledge-graph.json','domain-graph.json','code-lessons.json','diff-overlay.json','meta.json','config.json'])if(files.has(graphDir+'/'+name)){json(files,graphDir+'/'+name);allowed.add(graphDir+'/'+name);}
  if(files.has(graphDir+'/config.json')){
   const config=json(files,graphDir+'/config.json');if(config.autoUpdate!==undefined&&config.autoUpdate!==false||config.outputLanguage!==undefined&&typeof config.outputLanguage!=='string'||Object.keys(config).some(k=>!['autoUpdate','outputLanguage'].includes(k)))throw Error('UA archive config permits only autoUpdate:false and outputLanguage');
  }
  if(files.has(graphDir+'/code-lessons.json')){
   const lessons=json(files,graphDir+'/code-lessons.json');if(!lessons.files||Array.isArray(lessons.files))throw Error('Invalid native lessons');
   for(const [file,lesson] of Object.entries(lessons.files)){
    if(!sources.has(file)||typeof lesson.overview!=='string'||!Array.isArray(lesson.sections))throw Error('Invalid lesson source/shape: '+file);
    for(const section of lesson.sections){if(typeof section.title!=='string'||typeof section.explanation!=='string')throw Error('Invalid lesson section');checkSpan(files,'project/'+file,section.lineRange);}
   }
  }
 }else{
  tool='codeboarding';runtime='CodeBoarding native HTML v1 + pinned Cytoscape/Dagre assets';
  allowed.add('analysis.json');allowed.add('native/.codeboarding-render.json');
  const analysis=json(files,'analysis.json'),manifest=json(files,'native/.codeboarding-render.json');
  if(analysis.metadata?.format_version!=='v1'||!Array.isArray(analysis.components)||!analysis.files)throw Error('Unsupported native CodeBoarding analysis');
  if(manifest.version!==1||!Array.isArray(manifest.outputs?.html))throw Error('Invalid native page inventory');
  const names=manifest.outputs.html,root=names.filter(n=>['overview.html','on_boarding.html'].includes(n));
  if(root.length!==1)throw Error('Invalid root page inventory');
  const expected=new Set(root);
  function components(list){for(const c of list){
   if(c.components?.length){expected.add(c.name.replace(/[^\p{L}\p{N}_]+/gu,'_')+'.html');components(c.components);}
   for(const ref of c.key_entities||[]){if(!ref.reference_file)continue;const file=sourcePath(ref.reference_file),key='source/'+file;if(!files.has(key))throw Error('Missing indexed source: '+file);if(ref.reference_start_line!=null||ref.reference_end_line!=null)checkSpan(files,key,[ref.reference_start_line,ref.reference_end_line]);}
  }}components(analysis.components);
  if(names.length!==expected.size||names.some(n=>!expected.has(n))||new Set(names.map(n=>n.toLowerCase())).size!==names.length)throw Error('Unexpected native page inventory');
  for(const name of expected){if(!files.has('native/'+name))throw Error('Missing native page: '+name);allowed.add('native/'+name);}
  for(const file of Object.keys(analysis.files)){const key='source/'+sourcePath(file);if(!files.has(key))throw Error('Missing indexed source: '+file);allowed.add(key);}
  for(const [name,hash] of Object.entries(cbAssets)){const key='native/assets/'+name;if(!files.has(key)||sha(files.get(key))!==hash)throw Error('Missing/modified CodeBoarding dependency: '+name);allowed.add(key);}
 }
 for(const name of files.keys())if(!allowed.has(name))throw Error('Unexpected public file: '+name);
 return {tool,runtime,graphDir};
}
async function serveUA(snapshot,{CSP,markdown,log}){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ua-public-snapshot-'));
 for(const [name,data] of snapshot.files){const target=path.join(temp,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);}
 const token=crypto.randomBytes(24).toString('hex');
 const child=spawn(process.execPath,[path.join(temp,'viewer/bin/viewer.mjs'),path.join(temp,'project'),'--port','0','--no-open'],{env:{...process.env,UNDERSTAND_ACCESS_TOKEN:token},stdio:['ignore','pipe','pipe']});
 let backend;
 try{backend=await new Promise((resolve,reject)=>{
  let output='',errors='';const timer=setTimeout(()=>reject(Error('UA native startup timed out')),15000);
  child.stdout.on('data',data=>{output+=data.toString();const match=output.match(/http:\/\/127\.0\.0\.1:(\d+)\//);if(match){clearTimeout(timer);resolve('http://127.0.0.1:'+match[1]);}});
  child.stderr.on('data',data=>{errors=(errors+data.toString()).slice(-1500);});
  child.once('error',error=>{clearTimeout(timer);reject(error);});child.once('exit',code=>{clearTimeout(timer);reject(Error('UA native startup exited '+code+': '+errors.replaceAll(token,'[token]')));});
 });}catch(error){child.kill();fs.rmSync(temp,{recursive:true,force:true});throw error;}
 const endpoints=new Set(['/knowledge-graph.json','/domain-graph.json','/code-lessons.json','/diff-overlay.json','/meta.json','/config.json','/file-content.json','/staleness.json']);
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.woff2':'font/woff2'};
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://public');const pathname=u.pathname;
  const safeUrl=new URL(u);if(safeUrl.searchParams.has('token'))safeUrl.searchParams.set('token','[token]');
  const record=status=>log({url:safeUrl.pathname+safeUrl.search,status});
  if(pathname==='/app/'||pathname==='/app/index.html'){
   if(!u.searchParams.has('token')){res.writeHead(302,{Location:'/app/?token='+token,'Cache-Control':'no-store'});res.end();record(302);return;}
  }
  let upstreamPath;
  if(endpoints.has(pathname))upstreamPath=pathname+u.search;
  else if(pathname.startsWith('/app/'))upstreamPath=pathname.slice(4)+u.search;
  else if(!['/','/index.html','/README.md'].includes(pathname)&&snapshot.files.has('viewer/dist'+pathname))upstreamPath=pathname+u.search;
  if(upstreamPath){
   const upstream=http.get(backend+upstreamPath,response=>{res.writeHead(response.statusCode,{...response.headers,'Content-Security-Policy':CSP,'Cache-Control':'no-store'});response.pipe(res);record(response.statusCode);});
   upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end('Native viewer unavailable');});return;
  }
  const name=pathname==='/'?'index.html':pathname.slice(1);
  if(!['index.html','README.md'].includes(name)){res.writeHead(404);res.end('Not found');record(404);return;}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':CSP,'Cache-Control':'no-store'});
  res.end(name.endsWith('.md')?markdown(snapshot.files.get(name).toString('utf8')):snapshot.files.get(name));record(200);
 });
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});}catch(error){child.kill();fs.rmSync(temp,{recursive:true,force:true});throw error;}
 const origin='http://127.0.0.1:'+server.address().port;
 return {origin,url:origin+'/index.html',sanitize:value=>JSON.parse(JSON.stringify(value).replaceAll(token,'[token]')),close:async()=>{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});if(child.exitCode===null){await new Promise(resolve=>{child.once('exit',resolve);child.kill();});}fs.rmSync(temp,{recursive:true,force:true});}};
}
function copySource(root,file,destination){
 root=path.resolve(root);file=sourcePath(file);
 let current=root;if(fs.lstatSync(current).isSymbolicLink())throw Error('Symlink source root');
 for(const part of file.split('/')){current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw Error('Symlink source: '+file);}
 fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(current,destination,fs.constants.COPYFILE_EXCL);
}
function prepare(tool,output,options){
 const publicRoot=path.join(output,'public'),sha=data=>crypto.createHash('sha256').update(data).digest('hex');
 const changes=[];
 if(tool==='ua'){
  if(!options.project)throw Error('UA init requires --project SOURCE');
  const viewer=options.viewer||path.join(__dirname,'runtimes/ua');
  for(const [name,hash] of Object.entries(uaRuntime.files)){
   const data=fs.readFileSync(path.join(viewer,name));if(sha(data)!==hash)throw Error('UA viewer differs from verified runtime: '+name);
   const to=path.join(publicRoot,'viewer',name);fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,data,{flag:'wx'});
  }
  const project=path.resolve(options.project),dir=['.understand-anything','.ua'].find(d=>fs.existsSync(path.join(project,d,'knowledge-graph.json')));
  if(!dir)throw Error('Missing native UA graph under source project');
  const graph=JSON.parse(fs.readFileSync(path.join(project,dir,'knowledge-graph.json')));
  for(const name of ['knowledge-graph.json','domain-graph.json','code-lessons.json','diff-overlay.json','meta.json'])if(fs.existsSync(path.join(project,dir,name)))copySource(project,dir+'/'+name,path.join(publicRoot,'project',dir,name));
  if(fs.existsSync(path.join(project,dir,'config.json'))){
   const sourceConfig=JSON.parse(fs.readFileSync(path.join(project,dir,'config.json')));
   fs.writeFileSync(path.join(publicRoot,'project',dir,'config.json'),JSON.stringify({autoUpdate:false,outputLanguage:typeof sourceConfig.outputLanguage==='string'?sourceConfig.outputLanguage:'en'}));
   changes.push('Reader config projects only autoUpdate:false and outputLanguage; source config/hooks unchanged.');
  }
  for(const file of new Set(graph.nodes.filter(n=>n.filePath!==undefined).map(n=>n.filePath)))copySource(project,file,path.join(publicRoot,'project',sourcePath(file)));
  fs.writeFileSync(path.join(publicRoot,'README.md'),'# Open the guide\n\n[Open native Understand Anything](/app/). Use Overview, Learn or Deep Dive. Search a component, follow the tour, and open its source preview. Close source/detail views to return to the overview.\n\nThis is a frozen source archive. Native Git freshness may be unknown; bundled-byte identity does not establish freshness against a later checkout.\n');
  changes.push('Graph-listed source and selected matching sidecars copied; no Git metadata or other project files.','Bundled native viewer uses system fonts; no remote font requests.');
 }else if(tool==='codeboarding'){
  if(!options.analysis||!options.render||!options.source)throw Error('CodeBoarding init requires --analysis FILE --render DIR --source SOURCE');
  const analysis=JSON.parse(fs.readFileSync(options.analysis));
  const manifest=JSON.parse(fs.readFileSync(path.join(options.render,'.codeboarding-render.json')));
  if(manifest.version!==1||!Array.isArray(manifest.outputs?.html))throw Error('Missing native HTML ownership inventory');
  fs.writeFileSync(path.join(publicRoot,'analysis.json'),fs.readFileSync(options.analysis));
  fs.mkdirSync(path.join(publicRoot,'native'));
  fs.writeFileSync(path.join(publicRoot,'native/.codeboarding-render.json'),JSON.stringify({version:1,outputs:{html:manifest.outputs.html}},null,2));
  const refs=[];function visit(items){for(const c of items){refs.push(...c.key_entities||[]);visit(c.components||[]);}}visit(analysis.components);
  const assetUrls={
   'https://unpkg.com/dagre@0.8.5/dist/dagre.min.js':'assets/dagre-0.8.5.min.js',
   'https://unpkg.com/cytoscape@3.23.0/dist/cytoscape.min.js':'assets/cytoscape-3.23.0.min.js',
   'https://unpkg.com/cytoscape-dagre@2.4.0/cytoscape-dagre.js':'assets/cytoscape-dagre-2.4.0.js',
  };
  for(const file of manifest.outputs.html){
   if(path.basename(file)!==file||!file.endsWith('.html'))throw Error('Unsafe native page name');
   let text=fs.readFileSync(path.join(options.render,file),'utf8');
   text=text.replace(/href="([^"]+)"/g,(match,url)=>{
    for(const ref of refs){if(!ref.reference_file)continue;const relative=sourcePath(ref.reference_file),tail='/'+relative+'#L'+ref.reference_start_line+'-L'+ref.reference_end_line;
     if(url.endsWith(tail))return 'href="/source/'+relative+'#L'+ref.reference_start_line+'-L'+ref.reference_end_line+'"';
    }return match;
   });
   for(const [remote,local] of Object.entries(assetUrls))text=text.replaceAll(remote,local);
   text=text.replace(/<img\b[^>]*src="https:\/\/img\.shields\.io[^>]*alt="([^"]*)"[^>]*>/g,'$1');
   fs.writeFileSync(path.join(publicRoot,'native',file),text);
  }
  fs.mkdirSync(path.join(publicRoot,'native/assets'));
  for(const name of Object.keys(cbAssets))fs.copyFileSync(path.join(__dirname,'codeboarding-assets',name),path.join(publicRoot,'native/assets',name));
  for(const file of Object.keys(analysis.files))copySource(options.source,file,path.join(publicRoot,'source',sourcePath(file)));
  const root=manifest.outputs.html.find(n=>['overview.html','on_boarding.html'].includes(n));
  fs.writeFileSync(path.join(publicRoot,'README.md'),'# Open the guide\n\n[Open native CodeBoarding hierarchy](native/'+root+'). Read Details, expand a component, and open a source citation. Text Expand is same-tab; Back returns. Canvas expansion and source citations open a new tab; close it to return to its owning page.\n\nSource citations refer to the bundled snapshot, which may differ from a later checkout.\n');
  changes.push('Native HTML page set selected through renderer ownership inventory.','Only source URLs, CDN library URLs and remote badge images adapted; graph scripts unchanged.','Source snapshot follows canonical native files index.');
 }else throw Error('Unsupported native tool: '+tool);
 fs.writeFileSync(path.join(output,'internal/publication.json'),JSON.stringify({tool,changes},null,2));
}
module.exports={inspect,serveUA,sourcePath,prepare};
