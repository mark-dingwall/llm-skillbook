const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const RUN=path.resolve(__dirname,'..'),SCRIPTS=path.join(RUN,'codebase-to-proschi/scripts');
const api=require(path.join(SCRIPTS,'onboarding-lib.cjs'));
const old=path.join(__dirname,'fixtures/native');
function base(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'native-onboarding-'));t.after(()=>fs.rmSync(root,{force:true,recursive:true}));for(const d of ['public','internal','reviews'])fs.mkdirSync(path.join(root,d));fs.writeFileSync(path.join(root,'public/index.html'),'<h1>Folio</h1><a href="README.md">Open guide</a>');return root;}
function ua(t){
 const root=base(t),pub=path.join(root,'public'),viewer=path.join(SCRIPTS,'runtimes/ua');
 const files=require(path.join(SCRIPTS,'ua-runtime.json')).files;
 for(const name of Object.keys(files)){const to=path.join(pub,'viewer',name);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(viewer,name),to);}
 fs.mkdirSync(path.join(pub,'project/.ua'),{recursive:true});
 fs.copyFileSync(path.join(old,'folio-source/folio.py'),path.join(pub,'project/folio.py'));
 fs.copyFileSync(path.join(old,'folio-source/.ua/knowledge-graph.json'),path.join(pub,'project/.ua/knowledge-graph.json'));
 fs.writeFileSync(path.join(pub,'project/.ua/code-lessons.json'),JSON.stringify({version:1,files:{'folio.py':{overview:'An in-process queue and file receipts.',sections:[{title:'Pop before write',lineRange:[34,40],explanation:'The item leaves pending before append; a failed append is not requeued.'}]}}}));
 fs.writeFileSync(path.join(pub,'README.md'),'# Open Folio\n\n[Open native UA](/app/). This frozen source archive has no live Git freshness guarantee.\n');return root;
}
function cb(t){
 const root=base(t),pub=path.join(root,'public');fs.cpSync(path.join(old,'codeboarding/html'),path.join(pub,'native'),{recursive:true});
 fs.copyFileSync(path.join(old,'codeboarding/analysis.json'),path.join(pub,'analysis.json'));
 fs.mkdirSync(path.join(pub,'source'));fs.copyFileSync(path.join(old,'folio-cb-source/folio.py'),path.join(pub,'source/folio.py'));
 for(const p of fs.readdirSync(path.join(pub,'native')).filter(p=>p.endsWith('.html'))){const target=path.join(pub,'native',p);let s=fs.readFileSync(target,'utf8').replaceAll('http://127.0.0.1:18975/source/','/source/');s=s.replace(/<img\b[^>]*src="https:\/\/img\.shields\.io[^>]*alt="([^"]*)"[^>]*>/g,'$1');fs.writeFileSync(target,s);}
 fs.writeFileSync(path.join(pub,'README.md'),'# Open Folio\n\n[Open native hierarchy](native/overview.html). Expand Folio runtime; source links open new tabs.\n');return root;
}
test('UA accepts matching graph, source, lessons and native runtime',t=>assert.equal(api.check(ua(t)).tool,'ua'));
test('UA excludes unreferenced source and authoring files',t=>{const root=ua(t);fs.writeFileSync(path.join(root,'public/project/architecture-model.md'),'secret');assert.throws(()=>api.check(root),/Unexpected public file/);});
test('UA rejects paths outside snapshot and invalid lesson spans',t=>{
 const root=ua(t),g=path.join(root,'public/project/.ua/knowledge-graph.json'),graph=JSON.parse(fs.readFileSync(g));graph.nodes[0].filePath='../internal/model.md';fs.writeFileSync(g,JSON.stringify(graph));assert.throws(()=>api.check(root),/Unsafe source path|outside/);
 fs.copyFileSync(path.join(old,'folio-source/.ua/knowledge-graph.json'),g);
 const lessonPath=path.join(root,'public/project/.ua/code-lessons.json'),lessons=JSON.parse(fs.readFileSync(lessonPath));lessons.files['folio.py'].sections[0].lineRange=[34,400];fs.writeFileSync(lessonPath,JSON.stringify(lessons));assert.throws(()=>api.check(root),/Invalid source\/lesson span/);
});
test('UA native auth/bootstrap and frozen source work without private access',async t=>{
 const root=ua(t),snap=api.freeze(root),server=await api.serve(snap);t.after(()=>server.close());
 assert.match(await (await fetch(server.url)).text(),/<h1>Folio/);
 const launch=await fetch(server.origin+'/app/',{redirect:'manual'});assert.equal(launch.status,302);
 const location=launch.headers.get('location'),token=new URL(location,server.origin).searchParams.get('token');assert.ok(token);
 assert.equal(typeof server.sanitize,'function');
 assert.equal(JSON.stringify(server.sanitize({url:location})).includes(token),false);
 assert.equal((await fetch(server.origin+'/knowledge-graph.json')).status,403);
 const graph=await (await fetch(server.origin+'/knowledge-graph.json?token='+token)).json();assert.equal(graph.project.name,'Folio');
 fs.writeFileSync(path.join(root,'public/project/folio.py'),'changed after launch');
 const source=await (await fetch(server.origin+'/file-content.json?token='+token+'&path=folio.py')).json();assert.match(source.content,/class Intake/);
 const lessons=await (await fetch(server.origin+'/code-lessons.json?token='+token)).json();assert.ok(lessons.files['folio.py']);
 for(const target of ['/internal/architecture-model.md','/reviews/receipt.json','/project/folio.py','/viewer/bin/viewer.mjs'])assert.equal((await fetch(server.origin+target)).status,404);
 assert.equal((await fetch(server.origin+'/file-content.json?token='+token+'&path=../internal/model.md')).status,400);
 for(const data of snap.files.values())assert.equal(data.includes(token),false);
});
test('CodeBoarding derives native pages and bounded source roles',t=>assert.equal(api.check(cb(t)).tool,'codeboarding'));
test('CodeBoarding accepts native whole-file references without fabricated spans',t=>{
 const root=cb(t),p=path.join(root,'public/analysis.json'),analysis=JSON.parse(fs.readFileSync(p));
 analysis.components[0].key_entities[0].reference_start_line=null;analysis.components[0].key_entities[0].reference_end_line=null;
 fs.writeFileSync(p,JSON.stringify(analysis));assert.equal(api.check(root).tool,'codeboarding');
});
test('CodeBoarding manifest cannot admit an arbitrary extra page',t=>{
 const root=cb(t),pub=path.join(root,'public');fs.writeFileSync(path.join(pub,'native/architecture-model.html'),'<p>private</p>');
 const p=path.join(pub,'native/.codeboarding-render.json'),m=JSON.parse(fs.readFileSync(p));m.outputs.html.push('architecture-model.html');fs.writeFileSync(p,JSON.stringify(m));assert.throws(()=>api.check(root),/Unexpected native page|page inventory/);
});
test('CodeBoarding source preview supports line anchors and blocks siblings',async t=>{
 const root=cb(t),server=await api.serve(api.freeze(root));t.after(()=>server.close());
 const overview=await fetch(server.origin+'/native/overview.html');assert.match(overview.headers.get('content-security-policy'),/script-src 'self' 'unsafe-inline'/);
 const source=await fetch(server.origin+'/source/folio.py');assert.match(await source.text(),/id="L34"/);
 assert.equal((await fetch(server.origin+'/source/../internal/model.md')).status,404);
});
test('CodeBoarding range links scroll to and highlight the cited lines',async t=>{
 const {chromium}=require(path.join(SCRIPTS,'node_modules/playwright'));
 const root=cb(t),server=await api.serve(api.freeze(root));t.after(()=>server.close());
 const browser=await chromium.launch({headless:true});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:700,height:240}});
 await page.goto(server.origin+'/source/folio.py#L34-L40');
 const inside=await page.locator('#L34').evaluate(e=>({y:e.getBoundingClientRect().y,color:getComputedStyle(e).backgroundColor}));
 const outside=await page.locator('#L33').evaluate(e=>getComputedStyle(e).backgroundColor);
 assert.notEqual(inside.color,outside,'Cited range has no visible highlight');
 assert.ok(inside.y>=0&&inside.y<240,'Cited first line is outside viewport');
});
test('browser observations expose source-tab opening and closing',async t=>{
 const root=cb(t),snapshot=api.freeze(root),{createGateway}=require(path.join(SCRIPTS,'browser-gateway.cjs'));
 const gateway=await createGateway({snapshotOutput:root,expectedHash:snapshot.hash,output:path.join(root,'reviews/browser')});t.after(()=>gateway.close());
 const first=await gateway.call('browser_open',{url:new URL('/native/Folio_runtime.html',gateway.baseUrl).href});
 const source=JSON.parse(first.content[0].text).links.find(l=>l.href.includes('#L34-L40'));
 const opened=JSON.parse((await gateway.call('browser_click',{role:'link',name:source.name})).content[0].text);
 assert.equal(opened.openedNewTab,true);assert.equal(opened.tabs.length,2);
 const back=JSON.parse((await gateway.call('browser_back')).content[0].text);
 assert.equal(back.closedTab,true);assert.equal(back.tabs.length,1);assert.match(back.url,/Folio_runtime.html/);
});
test('browser click supports native visual targets by coordinates',async t=>{
 const root=cb(t);fs.writeFileSync(path.join(root,'public/index.html'),'<button style="position:absolute;left:40px;top:40px;width:150px;height:50px" onclick="this.textContent=\'Clicked\'">Tap</button>');
 const snapshot=api.freeze(root),{createGateway}=require(path.join(SCRIPTS,'browser-gateway.cjs'));
 const gateway=await createGateway({snapshotOutput:root,expectedHash:snapshot.hash,output:path.join(root,'reviews/browser')});t.after(()=>gateway.close());
 await gateway.call('browser_open');const clicked=await gateway.call('browser_click',{x:80,y:65});assert.match(JSON.parse(clicked.content[0].text).text,/Clicked/);
});
test('UA init publishes only graph-listed source with bundled native viewer',t=>{
 const {spawnSync}=require('node:child_process'),root=base(t),out=path.join(root,'delivery');
 const result=spawnSync(process.execPath,[path.join(SCRIPTS,'onboarding.mjs'),'init',out,'--tool','ua','--project',path.join(old,'folio-source')],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);assert.equal(api.check(out).tool,'ua');
 assert.equal(fs.existsSync(path.join(out,'public/project/.git')),false);
 assert.equal(fs.existsSync(path.join(out,'public/project/folio.py')),true);
});
test('UA init projects only reader configuration and preserves live settings',t=>{
 const {spawnSync}=require('node:child_process'),root=base(t),input=path.join(root,'input');fs.mkdirSync(path.join(input,'.ua'),{recursive:true});
 for(const file of ['folio.py','.ua/knowledge-graph.json'])fs.copyFileSync(path.join(old,'folio-source',file),path.join(input,file));
 const settings={autoUpdate:true,outputLanguage:'fr',privateAuthoringNote:'not public'};
 fs.writeFileSync(path.join(input,'.ua/config.json'),JSON.stringify(settings));
 const out=path.join(root,'delivery'),result=spawnSync(process.execPath,[path.join(SCRIPTS,'onboarding.mjs'),'init',out,'--tool','ua','--project',input],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out,'public/project/.ua/config.json'))),{autoUpdate:false,outputLanguage:'fr'});
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(input,'.ua/config.json'))),settings);
});
test('CodeBoarding init preserves native graph scripts and adapts local source/assets',t=>{
 const {spawnSync}=require('node:child_process'),root=base(t),out=path.join(root,'delivery');
 const result=spawnSync(process.execPath,[path.join(SCRIPTS,'onboarding.mjs'),'init',out,'--tool','codeboarding','--analysis',path.join(old,'codeboarding/analysis.json'),'--render',path.join(old,'codeboarding/html'),'--source',path.join(old,'folio-cb-source')],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);assert.equal(api.check(out).tool,'codeboarding');
 const original=fs.readFileSync(path.join(old,'codeboarding/html/overview.html'),'utf8'),published=fs.readFileSync(path.join(out,'public/native/overview.html'),'utf8');
 assert.deepEqual([...published.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]),[...original.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]));
 assert.match(published,/href="\/source\/folio.py#L6-L18"/);
});
test('UA skill wrapper resolves the shared helper and its own tool',t=>{
 const {spawnSync}=require('node:child_process'),root=base(t),out=path.join(root,'delivery');
 const wrapper=path.join(RUN,'codebase-to-ua/scripts/onboarding.mjs');
 const result=spawnSync(process.execPath,[wrapper,'init',out,'--project',path.join(old,'folio-source')],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);assert.equal(api.check(out).tool,'ua');
});
module.exports={ua,cb};
