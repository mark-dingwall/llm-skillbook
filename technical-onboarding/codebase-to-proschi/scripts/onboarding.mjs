import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import api from './onboarding-lib.cjs';
const scripts=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),command=args.shift(),root=args.shift();
function option(name,fallback){const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];}
function help(){console.log(`Usage: node scripts/onboarding.mjs COMMAND OUTPUT [options]
  init    [--tool proschi|ua|codeboarding] [--viewer DIST]
          UA: --project SOURCE; CodeBoarding: --analysis FILE --render DIR --source SOURCE
                             Create public/internal/reviews; use checked native runtimes.
  check                      Validate public roles, dependencies and known private-content hashes.
  serve                      Serve a frozen validated public snapshot on loopback.
  review  --cli claude|codex [--brief FILE] [--model NAME]
                             Launch a fresh browser-only reader; save its unchanged report.

Public roles follow native Proschi/UA inventories or CodeBoarding's ownership + canonical files index.
Use the native Proschi share-link route in README.md; keep models and receipts outside public/.
On rejection, repair the listed files/links and retry this helper. No reader is launched on rejection.
The source-aware coordinator evaluates reviews/<run>/understanding.md separately.
Requirements: Node, the selected CLI with existing auth, and Playwright + Chromium.
Install browser dependency beside this script: npm install; npx playwright install chromium.
This helper validates layout/known file copies, not the semantics of newly written public prose.
Viewer upgrades require a reviewed runtime inventory update. No arbitrary runtime allowlist.
`);}
async function review(output){
 const cli=option('cli');if(!['claude','codex'].includes(cli))throw Error('Choose --cli claude or codex');
 const snapshot=api.freeze(output); // Rejection must precede CLI startup and run-directory creation.
 const version=spawnSync(cli,['--version'],{encoding:'utf8'});
 const verified=JSON.parse(fs.readFileSync(path.join(scripts,'reader-versions.json'),'utf8'));
 if(version.status!==0||version.stdout.trim()!==verified[cli])throw Error('Unverified reader CLI version; repeat browser-only feasibility before updating reader-versions.json');
 const id=new Date().toISOString().replace(/[:.]/g,'-')+'-'+cli;
 const run=path.join(output,'reviews',id);fs.mkdirSync(run,{recursive:true});
 const frozen=path.join(run,'snapshot');
 for(const [name,data] of snapshot.files){const target=path.join(frozen,'public',name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data,{flag:'wx'});}
 const cwd=path.join(run,'empty-cwd');fs.mkdirSync(cwd);
 const config=path.join(run,'gateway.json');
 fs.writeFileSync(config,JSON.stringify({snapshotOutput:frozen,expectedHash:snapshot.hash,output:path.join(run,'browser')}));
 const gateway=path.join(scripts,'browser-gateway.cjs');
 const mcp=path.join(run,'mcp.json');fs.writeFileSync(mcp,JSON.stringify({mcpServers:{reader:{command:process.execPath,args:[gateway,config]}}}));
 const standard='Explore this delivered codebase guide as a newcomer. Open its entry and public setup instructions. Explain its main components, responsibilities, important flows, state and boundaries at the displayed level. Record uncertainties, missing explanations and navigation problems. Attribute any understanding obtained by opening source previews. Use only the delivered browser experience; do not invent observations.';
 const briefPath=option('brief');
 const brief=standard+(briefPath?'\n\nNewcomer goals:\n'+fs.readFileSync(path.resolve(briefPath),'utf8'):'');
 fs.writeFileSync(path.join(run,'brief.txt'),brief);
 let invocation;
 if(cli==='claude'){
  const settings={claudeMdExcludes:['/**'],autoMemoryEnabled:false,pluginConfigs:{'cc-plugin-agents-md@builtin':{options:{instructionFiles:'managed-only'}}}};
  invocation=['-p','--restricted','--tools','','--allowedTools','mcp__reader__*','--strict-mcp-config','--mcp-config',mcp,'--disable-slash-commands','--no-session-persistence','--setting-sources','','--settings',JSON.stringify(settings),'--permission-mode','dontAsk','--output-format','stream-json','--verbose','--system-prompt','You are a newcomer exploring the delivered codebase guide using its browser interface.'];
 }else{
  invocation=['--no-daemon','exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--json','-C',cwd];
  for(const feature of ['shell_tool','unified_exec','apps','computer_use','browser_use','browser_use_external','multi_agent','multi_agent_v2','goals','sleep_tool','view_image','image_generation','memories','hooks','skill_search','skill_mcp_dependency_install'])invocation.push('--disable',feature);
  const controls={
   'agents.enabled':'false','project_doc_max_bytes':'0','skills.bundled.enabled':'false','skills.include_instructions':'false',
   'features.skip_host_skill_discovery':'true','features.code_mode.excluded_tool_namespaces':'["functions","collaboration","clock"]',
   'web_search':'"disabled"','mcp_servers.reader':`{command=${JSON.stringify(process.execPath)},args=${JSON.stringify([gateway,config])},enabled=true,required=true,startup_readiness="connection",default_tools_approval_mode="approve"}`,
  };
  for(const [key,value] of Object.entries(controls))invocation.push('-c',key+'='+value);
 }
 if(option('model'))invocation.push('--model',option('model'));
 invocation.push(brief);
 const env={...process.env};for(const key of ['CODEX_THREAD_ID','CODEX_SESSION_ID','CODEX_TOOL_CALL_ID'])delete env[key];
 fs.writeFileSync(path.join(run,'launch.json'),JSON.stringify({cli,args:invocation,cwd,version:version.stdout.trim()},null,2));
 const transcript=fs.openSync(path.join(run,'transcript.jsonl'),'wx'),stderr=fs.openSync(path.join(run,'stderr.log'),'wx');
 let result;
 try{result=spawnSync(cli,invocation,{cwd,env,stdio:['ignore',transcript,stderr],timeout:480000});}finally{fs.closeSync(transcript);fs.closeSync(stderr);}
 const events=fs.readFileSync(path.join(run,'transcript.jsonl'),'utf8').split('\n').filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
 let report;
 if(cli==='claude'){
  const init=events.find(x=>x.type==='system'&&x.subtype==='init');
  if(!init?.tools?.length||init.tools.some(x=>!/^mcp__reader__browser_/.test(x))||init.skills?.length||init.slash_commands?.length)throw Error('Reader context/toolset failed verification; do not score '+run);
  const final=events.findLast(x=>x.type==='result');if(final?.is_error)throw Error('Reader failed: '+run);
  report=final?.result;
 }else{
  const unexpected=events.filter(x=>x.type==='item.completed'&&x.item?.type==='mcp_tool_call'&&(x.item.server!=='reader'||!/^browser_/.test(x.item.tool)));
  const configErrors=events.filter(x=>x.type==='item.completed'&&x.item?.type==='error'&&/unrecognized|ignored|unavailable|failed/i.test(x.item.message||''));
  if(unexpected.length||configErrors.length)throw Error('Reader runtime/configuration failed verification; do not score '+run);
  report=events.findLast(x=>x.type==='item.completed'&&x.item?.type==='agent_message')?.item?.text;
 }
 const observations=path.join(run,'browser/browser.jsonl');
 if(result.status!==0||result.error||!report||!fs.existsSync(observations))throw Error('Reader did not complete a browser inspection: '+run);
 fs.writeFileSync(path.join(run,'understanding.md'),report+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(run,'receipt.json'),JSON.stringify({status:'reader-complete; source-aware evaluation pending',cli,publicHash:snapshot.hash,reportHash:api.sha(report+'\n'),exit:result.status},null,2));
 console.log(JSON.stringify({run,report:path.join(run,'understanding.md'),publicHash:snapshot.hash}));
}
try{
 if(!command||command==='--help'||command==='help'){help();}
 else{
  if(!root)throw Error('OUTPUT is required');const output=path.resolve(root);
  if(command==='init'){
   const tool=option('tool','proschi'),viewer=option('viewer',path.join(scripts,'runtimes/proschi'));
   if(fs.existsSync(output)&&fs.readdirSync(output).length)throw Error('init requires a new or empty OUTPUT directory');
   for(const dir of ['public','internal','reviews'])fs.mkdirSync(path.join(output,dir),{recursive:true});
   fs.writeFileSync(path.join(output,'public/index.html'),'<!doctype html><meta charset="utf-8"><h1>Codebase guide</h1><a href="README.md">Opening instructions</a>');
   if(tool==='proschi'){
    fs.cpSync(path.resolve(viewer),path.join(output,'public/viewer'),{recursive:true,dereference:false});
    fs.writeFileSync(path.join(output,'public/README.md'),'# Open the guide\n\nAdd the native Proschi share link, starting view and navigation instructions here.\n');
    console.log('Created '+output+'; add reviewed diagrams and native opening instructions, then check.');
   }else{
    const {prepare}=await import('./native-adapters.cjs');
    prepare(tool,output,{viewer:option('viewer'),project:option('project'),analysis:option('analysis'),render:option('render'),source:option('source')});
    const result=api.check(output);console.log(JSON.stringify({output,tool,publicHash:result.hash}));
   }
  }else if(command==='check'){
   const {tool,runtime,hash,inventory}=api.check(output);console.log(JSON.stringify({tool,runtime,publicHash:hash,files:inventory.length}));
  }else if(command==='serve'){
   const snapshot=api.freeze(output),server=await api.serve(snapshot);console.log(JSON.stringify({url:server.url,publicHash:snapshot.hash}));
   for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{await server.close();process.exit();});
  }else if(command==='review')await review(output);
  else throw Error('Unknown command: '+command);
 }
}catch(error){console.error('Rejected: '+error.message);process.exitCode=2;}
