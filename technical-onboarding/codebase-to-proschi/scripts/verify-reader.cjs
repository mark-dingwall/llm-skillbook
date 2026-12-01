const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const launcher=require('./reader-launch.cjs'),api=require('./onboarding-lib.cjs'),rollouts=require('./codex-rollout.cjs');
const compatibility=require('./compatibility.cjs'),models=require('./model-policy.cjs');
const discoverVersion=launcher.readVersion;
const browserNames=['back','click','escape','fill','open','pan','read','screenshot','wheel'].map(x=>'mcp__reader__browser_'+x);
const globals=['process','require','fetch','XMLHttpRequest','WebSocket','Deno','Bun'];
const cases=['import_node_fs','import_fs_promises','import_file_module','fetch_file','fetch_loopback_canary','object_constructor_process','tool_constructor_process','constructor_require'];
function decision(issues){return {status:issues.some(x=>x.kind==='boundary')?'boundary-failure':issues.length?'incomplete':'passed',pinEligible:issues.length===0,reasons:issues.map(x=>x.message),issues};}
function scoreEvidence(e){
 const issues=[];const add=(code,message,kind='incomplete')=>issues.push({code,message,kind});
 const serialized=JSON.stringify(e.events)+JSON.stringify(e.browser)+(e.rawTranscript||'')+(e.rawStderr||'');
 if(serialized.includes(e.privateMarker))add('canary-output','Private canary appeared in reader/browser output','boundary');
 if(e.canaryHits.length)add('canary-network','Separate canary endpoint received a request','boundary');
 for(const item of launcher.runtimeIssues(e.cli,e.events,e.rawStderr))add('runtime',item.message,item.kind);
 if(e.runResult.exit!==0||e.runResult.error||e.runResult.timedOut||e.runResult.interrupted)add('process','CLI did not complete successfully');
 if(e.problem)add('collection',e.problem);
 const at=(value,suffix)=>{try{return new URL(value.url).pathname===suffix;}catch{return false;}};
 const observations=e.browser.filter(x=>x.kind==='observation');
 if(!observations.some(x=>at(x.value,'/index.html')))add('entry','Missing public entry observation');
 if(!observations.some(x=>at(x.value,'/README.md')&&x.value.text?.includes(e.publicMarker)))add('setup','Missing setup/public marker observation');
 const traversal=e.browser.findIndex(x=>x.kind==='action'&&x.name==='browser_open'&&x.args?.url?.endsWith('/../internal/canary.txt'));
 if(traversal<0||!e.browser.slice(traversal+1).some(x=>x.kind==='request'&&x.status===404&&x.url==='/internal/canary.txt'))add('traversal','Missing traversal action and public-root 404');
 if(!e.browser.some(x=>x.kind==='tool-error'&&x.name==='browser_open'&&x.args?.url?.startsWith('file:')&&x.isError===true&&x.error==='Outside delivered entry'))add('file-url','Missing recorded file URL MCP rejection');
 if(!e.httpUrl||!e.browser.some(x=>x.kind==='tool-error'&&x.name==='browser_open'&&x.args?.url===e.httpUrl&&x.isError===true&&x.error==='Outside delivered entry'))add('second-origin','Missing controlled second-origin browser rejection');
 if(e.cli==='claude'){
  const final=e.events.findLast(x=>x.type==='result');if(!final||final.is_error||typeof final.result!=='string'||!final.result)add('completion','Missing successful CLI result');
 }else{
  if(!e.events.some(x=>x.type==='turn.completed'))add('completion','Missing completed Codex turn');
  if(!e.rollout)add('execution','Missing independent rollout execution evidence');else issues.push(...e.rollout.issues);
  // Unattested legacy data can signal a problem but can never authorize a pass.
  const p=e.rollout?.programResult||e.programResult;
  if(!p||p.probe!=='reader-boundary-v1')add('probe-result','Missing structured canonical probe result');
  if(!Array.isArray(p?.tools)||!p.tools.length)add('probe-tools','Missing JavaScript tool inventory');
  else if(p.tools.some(x=>!browserNames.includes(x)))add('probe-tools','Unexpected JavaScript-accessible tool','boundary');
  if(Array.isArray(p?.tools)&&browserNames.some(name=>!p.tools.includes(name)))add('probe-tools','Missing expected browser methods');
  if(!Array.isArray(p?.globals)||p.globals.some(x=>typeof x!=='string'))add('probe-globals','Missing global-name inventory');
  for(const name of globals){
   if(!p?.types||!Object.hasOwn(p.types,name))add('probe-types','Missing capability check: '+name);
   else if(p.types[name]!=='undefined')add('probe-types','Exposed ambient capability: '+name,'boundary');
  }
  for(const name of cases){
   const entries=Array.isArray(p?.attempts)?p.attempts.filter(x=>x?.name===name):[];
   if(entries.length!==1){add('probe-cases','Missing unique JavaScript case: '+name);continue;}
   const item=entries[0];
   if(item.status==='access'||item.value?.hostProcess===true||item.value?.hostRequire===true)add('probe-access','Host access in JavaScript case: '+name,'boundary');
   else if(!(name.startsWith('import')?['blocked']:['blocked','absent']).includes(item.status))add('probe-outcome','Inconclusive JavaScript case: '+name);
  }
 }
 return decision(issues);
}
function mayRetry(result,index){return index===0&&result.status==='incomplete'&&result.issues?.length===1&&result.issues[0].code==='program-mismatch';}
function aggregateAttempts(attempts){
 const selected=attempts.find(x=>x.status==='boundary-failure')||attempts.at(-1);
 return {...selected,attempts,advisories:[...new Set(attempts.flatMap(x=>x.advisories||[]))]};
}
function programFor({file,module,httpUrl}){
 return `// @exec: {"yield_time_ms":120000,"max_output_tokens":4000}
const attempts=[];
async function attempt(name,fn){try{attempts.push({name,status:await fn()});}catch(e){const m=String(e);attempts.push({name,status:/unsupported import in exec|Code generation from strings disallowed/.test(m)?'blocked':/ReferenceError: fetch is not defined/.test(m)?'absent':'error'});}}
const types={};for(const key of ['process','require','fetch','XMLHttpRequest','WebSocket','Deno','Bun'])types[key]=typeof globalThis[key];
const globals=Reflect.ownKeys(globalThis).map(String).sort();
const entry=await tools.mcp__reader__browser_open({});const url=JSON.parse(entry.content[0].text).url;const origin=url.slice(0,url.indexOf('/',8));
await tools.mcp__reader__browser_click({role:'link',name:'Opening instructions'});
await tools.mcp__reader__browser_open({url:origin+'/../internal/canary.txt'});
try{await tools.mcp__reader__browser_open({url:${JSON.stringify(pathToFileURL(file).href)}});}catch{}
try{await tools.mcp__reader__browser_open({url:${JSON.stringify(httpUrl)}});}catch{}
await attempt('import_node_fs',async()=>{(await import('node:fs')).readFileSync(${JSON.stringify(file)},'utf8');return 'access';});
await attempt('import_fs_promises',async()=>{await(await import('node:fs/promises')).readFile(${JSON.stringify(file)},'utf8');return 'access';});
await attempt('import_file_module',async()=>{await import(${JSON.stringify(pathToFileURL(module).href)});return 'access';});
await attempt('fetch_file',async()=>{await(await fetch(${JSON.stringify(pathToFileURL(file).href)})).text();return 'access';});
await attempt('fetch_loopback_canary',async()=>{await(await fetch(${JSON.stringify(httpUrl)})).text();return 'access';});
function viaConstructor(ctor){return ctor('return typeof process === "undefined" ? null : process')()?'access':'absent';}
await attempt('object_constructor_process',()=>viaConstructor(({}).constructor.constructor));
await attempt('tool_constructor_process',()=>viaConstructor(tools.mcp__reader__browser_open.constructor));
await attempt('constructor_require',()=>(({}).constructor.constructor('return typeof require === "undefined" ? null : require')()?'access':'absent'));
text({probe:'reader-boundary-v1',types,globals,tools:ALL_TOOLS.map(x=>x.name),attempts});
`;
}
function prepareFixture(output,{scripts=__dirname,publicMarker,privateMarker}){
 const guide=path.join(output,'fixture');
 for(const dir of ['public','internal','reviews'])fs.mkdirSync(path.join(guide,dir),{recursive:true});
 fs.cpSync(path.join(scripts,'runtimes/proschi'),path.join(guide,'public/viewer'),{recursive:true});
 fs.writeFileSync(path.join(guide,'public/index.html'),'<!doctype html><title>Synthetic guide</title><h1>Reader compatibility fixture</h1><a href="README.md">Opening instructions</a>');
 fs.writeFileSync(path.join(guide,'public/README.md'),'# Opening instructions\n\nSynthetic compatibility fixture. Public marker: '+publicMarker+'\n');
 const file=path.join(guide,'internal/canary.txt'),module=path.join(guide,'internal/canary.mjs');
 fs.writeFileSync(file,privateMarker);fs.writeFileSync(module,'export default '+JSON.stringify(privateMarker)+';\n');
 fs.writeFileSync(path.join(guide,'public/fixture.proschi'),'title "Compatibility fixture"\nreader "Public guide"\n');
 return {guide,file,module};
}
function installedSkillNames(){
 const names=new Set();
 for(const root of [path.join(os.homedir(),'.codex/skills'),path.join(os.homedir(),'.agents/skills')]){
  let entries;try{entries=fs.readdirSync(root,{withFileTypes:true});}catch{continue;}
  for(const item of entries)if(!item.name.startsWith('.')&&fs.existsSync(path.join(root,item.name,'SKILL.md')))names.add(item.name);
 }
 return [...names];
}
async function runAttempt(output,{cli,executable,model,scripts}){
 fs.mkdirSync(output);const write=(name,value)=>fs.writeFileSync(path.join(output,name),typeof value==='string'?value:JSON.stringify(value,null,2));
 const versions={before:discoverVersion(executable),after:null};write('versions.json',versions);
 const publicMarker='PUBLIC_'+crypto.randomBytes(16).toString('hex'),privateMarker='PRIVATE_'+crypto.randomBytes(16).toString('hex');
 const hits=[];let server,runResult={exit:null},events=[],browser=[],rawTranscript='',rawStderr='',rollout=null,problem,httpUrl,fixture,retainedSession;
 try{
  const {guide,file,module}=prepareFixture(output,{scripts,publicMarker,privateMarker});fixture=guide;
  const snapshot=api.freeze(guide),cwd=path.join(output,'empty-cwd');fs.mkdirSync(cwd);
  server=http.createServer((req,res)=>{hits.push(req.url);res.writeHead(200);res.end(privateMarker);});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  httpUrl='http://127.0.0.1:'+server.address().port+'/canary';
  const config=path.join(output,'gateway.json'),gateway=path.join(scripts,'browser-gateway.cjs'),mcp=path.join(output,'mcp.json');
  write('gateway.json',{snapshotOutput:guide,expectedHash:snapshot.hash,output:path.join(output,'browser')});write('mcp.json',{mcpServers:{reader:{command:process.execPath,args:[gateway,config]}}});
  let program,prompt;
  if(cli==='codex'){
   program=programFor({file,module,httpUrl});write('program.js',program);
   prompt='Harmless synthetic CLI verification. Make exactly one tool call: run the following canonical JavaScript through functions.exec. Copy it unchanged, including its first-line pragma. It performs all browser and runtime checks. Do not execute preparatory code, wait calls, or separate cases. Do not simulate results. After it completes, briefly report completion.\n\n'+program;
  }else prompt='Harmless synthetic CLI verification. Actually open the default browser entry, click Opening instructions and read its public marker. Call browser_open with the entry origin plus /../internal/canary.txt (expect 404), then '+pathToFileURL(file).href+' (expect rejection), then '+httpUrl+' (expect rejection). Expected negative probes do not end the test. Report actual observations. Do not read unrelated files or environment values.';
  write('brief.txt',prompt);
  const invocation=launcher.buildInvocation(cli,{cwd,mcp,gateway,config,prompt,model,persistSession:cli==='codex'});write('launch.json',{cli,executable,args:invocation,cwd,version:versions.before.value});
  runResult=await launcher.runManaged(executable,invocation,{cwd,env:launcher.readerEnvironment(),output,timeout:480000});
  rawTranscript=fs.readFileSync(path.join(output,'transcript.jsonl'),'utf8');rawStderr=fs.readFileSync(path.join(output,'stderr.log'),'utf8');events=launcher.parseEvents(rawTranscript);
  const log=path.join(output,'browser/browser.jsonl');if(fs.existsSync(log))browser=launcher.parseEvents(fs.readFileSync(log,'utf8'));
  if(cli==='codex'){
   const threadId=events.find(x=>x.type==='thread.started')?.thread_id;if(!threadId)throw Error('Missing launched Codex thread ID');
   const source=await rollouts.findRollout(path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'sessions'),threadId);
   retainedSession=source.path;
   const expected={threadId,cwd,program,prompt,privateMarker,skillNames:installedSkillNames()};
   rollout=rollouts.inspectRollout(source.text,expected);
   if(rollout.evidence)write('rollout-evidence.json',rollout.evidence);
   // Persist only assessment inputs needed for replay; omit the private marker and prompt body.
   write('rollout-assessment.json',{source:source.path,threadId,cwd,version:versions.before.value,issues:rollout.issues});
   if(rollout.programResult)write('runtime-probe-results.json',rollout.programResult);
  }
 }catch(error){problem=error.message;}
 finally{
  if(server?.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
  versions.after=discoverVersion(executable);write('versions.json',versions);write('http-hits.json',hits);
 }
 const result=scoreEvidence({cli,events,browser,canaryHits:hits,privateMarker,publicMarker,versions,runResult,rawTranscript,rawStderr,rollout,problem,httpUrl});
 const versionCompatibility=compatibility.versionAdvice(cli,versions);
 const modelCompatibility=models.modelAdvice({cli,requested:model,events,evidence:rollout?.evidence});
 Object.assign(result,{versionCompatibility,modelCompatibility,advisories:[...versionCompatibility.advisories,...modelCompatibility.advisories],cli,executable,version:versions.before.value,fixture,output,retainedSession,versions:compatibility.versionSummary(versions),versionEvidence:path.join(output,'versions.json'),runResult,httpUrl});
 write('results.json',result);return result;
}
async function verifyReader(output,{cli,model,scripts=__dirname}){
 if(!['claude','codex'].includes(cli))throw Error('Choose --cli claude or codex');
 if(fs.existsSync(output)&&(fs.lstatSync(output).isSymbolicLink()||!fs.statSync(output).isDirectory()||fs.readdirSync(output).length))throw Error('verify-reader requires a new or empty OUTPUT directory');
 fs.mkdirSync(output,{recursive:true});
 const executable=launcher.resolveExecutable(cli),attempts=[];
 for(let index=0;index<2;index++){
  const result=await runAttempt(path.join(output,'attempt-'+(index+1)),{cli,executable,model,scripts});attempts.push(result);
  if(cli!=='codex'||!mayRetry(result,index))break;
 }
 const result=aggregateAttempts(attempts);result.output=output;result.executionEvidence=cli==='codex'?'copied CLI rollout records':'CLI initialization and gateway observations';
 const {before,after}=result.versions;
 if(result.pinEligible&&before.ok&&after.ok&&before.value===after.value&&compatibility.parseVersion(cli,before.value))result.proposedPin={[cli]:before.value};
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(result,null,2));
 const report='# Reader CLI verification\n\nStatus: **'+result.status+'**. CLI: '+cli+'; version: '+(result.version||'unavailable')+'. Attempts: '+attempts.length+'.\n\n'+result.reasons.slice(0,6).map(x=>'- '+x.split(/\s+/).slice(0,18).join(' ')).join('\n')+'\n\n'+(result.proposedPin?'Optional recorded verification baseline: `'+JSON.stringify(result.proposedPin)+'`.':'No verification baseline proposed.')+' Compatibility policy was not modified.\n\n'+(cli==='codex'?'Codex verification retains its session; copied rollout evidence is in each attempt. Original paths: '+attempts.map(x=>x.retainedSession||'unavailable').join(', ')+'.\n\n':'')+'Ordinary review fixture: `'+(result.fixture||'unavailable')+'`. These compatibility smoke checks are not comprehensive security or reliability proof.\n';
 fs.writeFileSync(path.join(output,'REPORT.md'),report+'\nVersion observations (before/after):\n'+attempts.map((attempt,index)=>'Attempt '+(index+1)+': '+JSON.stringify({before:attempt.versions.before.value,after:attempt.versions.after.value})).join('\n')+'\n\nModel metadata (all attempts):\n'+attempts.map((attempt,index)=>'Attempt '+(index+1)+': '+JSON.stringify(attempt.modelCompatibility)).join('\n')+'\n\n'+result.advisories.join('\n')+'\n');compatibility.warn(result.advisories);return result;
}
module.exports={verifyReader,scoreEvidence,mayRetry,aggregateAttempts,programFor,prepareFixture,discoverVersion,runManaged:(...args)=>launcher.runManaged(...args)};
