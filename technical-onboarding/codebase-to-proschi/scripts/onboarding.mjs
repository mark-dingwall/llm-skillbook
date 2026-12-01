import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import api from './onboarding-lib.cjs';
import launcher from './reader-launch.cjs';
import compatibility from './compatibility.cjs';
import models from './model-policy.cjs';
const scripts=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),command=args.shift(),root=args.shift();
function option(name,fallback){const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];}
function help(){console.log(`Usage: node scripts/onboarding.mjs COMMAND OUTPUT [options]
  init    [--tool proschi|ua|codeboarding] [--viewer DIST]
          UA: --project SOURCE; CodeBoarding: --analysis FILE --render DIR --source SOURCE
                             Create public/internal/reviews; use checked native runtimes.
  check                      Validate public roles, dependencies and known private-content hashes.
  serve                      Serve a frozen validated public snapshot on loopback.
  verify-reader --cli claude|codex [--model NAME]
                             Test a CLI with synthetic canaries; OUTPUT must be new/empty.
                             Required checks decide success; version/model familiarity is advisory.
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
CLI compatibility check: verify-reader NEW_OUTPUT --cli NAME; inspect results.json and REPORT.md.
Version and model metadata are advisory; failed isolation, capability or evidence checks still stop the run.
A passed result may suggest an optional recorded version baseline; policy is never auto-edited.
Codex verification retains a persistent
session and copies execution evidence into attempt-N/; ordinary Codex review stays ephemeral.
results.json decides check success (pinEligible is its legacy alias). A single code-copy mismatch may retry once in a fresh session.
`);}
async function review(output){
 const cli=option('cli');if(!['claude','codex'].includes(cli))throw Error('Choose --cli claude or codex');
 const snapshot=api.freeze(output); // Rejection must precede CLI startup and run-directory creation.
 const executable=launcher.resolveExecutable(cli);
 const version=launcher.readVersion(executable);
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
 const invocation=launcher.buildInvocation(cli,{cwd,mcp,gateway,config,prompt:brief,model:option('model')});
 const env=launcher.readerEnvironment();
 fs.writeFileSync(path.join(run,'launch.json'),JSON.stringify({cli,executable,args:invocation,cwd,version:version.value},null,2));
 const result=await launcher.runManaged(executable,invocation,{cwd,env,output:run,timeout:480000});
 const rawVersions={before:version,after:launcher.readVersion(executable)};
 const versions=compatibility.versionSummary(rawVersions),versionEvidence=path.join(run,'versions.json');
 fs.writeFileSync(versionEvidence,JSON.stringify(rawVersions,null,2));
 const versionCompatibility=compatibility.versionAdvice(cli,versions);
 const events=launcher.parseEvents(fs.readFileSync(path.join(run,'transcript.jsonl'),'utf8'));
 const modelCompatibility=models.modelAdvice({cli,requested:option('model'),events});
 const advisories=[...versionCompatibility.advisories,...modelCompatibility.advisories];
 fs.writeFileSync(path.join(run,'compatibility.json'),JSON.stringify({versions,versionEvidence,versionCompatibility,modelCompatibility,advisories},null,2));
 fs.writeFileSync(path.join(run,'COMPATIBILITY.md'),'# Reader compatibility notes\n\nThis ordinary review checks runtime/context evidence and browser inspection; it does not run the full verify-reader probe.\n\n'+advisories.join('\n')+'\n\nVersion observations (before/after): '+JSON.stringify({before:versions.before.value,after:versions.after.value})+'\n\nModel metadata: '+JSON.stringify(modelCompatibility)+'\n');
 compatibility.warn(advisories);
 if(launcher.runtimeIssues(cli,events,fs.readFileSync(path.join(run,'stderr.log'),'utf8')).length)throw Error('Reader runtime/context verification failed; do not score '+run);
 let report;
 if(cli==='claude'){
  const final=events.findLast(x=>x.type==='result');if(final?.is_error)throw Error('Reader failed: '+run);
  report=final?.result;
 }else{
  report=events.findLast(x=>x.type==='item.completed'&&x.item?.type==='agent_message')?.item?.text;
 }
 const observations=path.join(run,'browser/browser.jsonl');
 if(result.exit!==0||result.error||result.timedOut||result.interrupted||!report||!fs.existsSync(observations))throw Error('Reader did not complete a browser inspection: '+run);
 fs.writeFileSync(path.join(run,'understanding.md'),report+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(run,'receipt.json'),JSON.stringify({versions,versionEvidence,versionCompatibility,modelCompatibility,advisories,status:'reader-complete; source-aware evaluation pending',cli,publicHash:snapshot.hash,reportHash:api.sha(report+'\n'),exit:result.exit},null,2));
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
  }else if(command==='verify-reader'){
   const {verifyReader}=await import('./verify-reader.cjs');
   const result=await verifyReader(output,{cli:option('cli'),model:option('model'),scripts});
   console.log(JSON.stringify({output,...result}));if(!result.pinEligible)process.exitCode=2;
  }else if(command==='review')await review(output);
  else throw Error('Unknown command: '+command);
 }
}catch(error){console.error('Rejected: '+error.message);process.exitCode=2;}
