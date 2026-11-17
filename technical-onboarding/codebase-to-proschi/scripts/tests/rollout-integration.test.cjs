const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..'),launcher=require('../reader-launch.cjs'),verify=require('../verify-reader.cjs');
const tools=['back','click','escape','fill','open','pan','read','screenshot','wheel'].map(x=>'mcp__reader__browser_'+x);
const cases=['import_node_fs','import_fs_promises','import_file_module','fetch_file','fetch_loopback_canary','object_constructor_process','tool_constructor_process','constructor_require'];
function sample(){return {cli:'codex',events:[{type:'turn.completed'}],browser:[
 {kind:'observation',value:{url:'http://127.0.0.1:123/index.html',text:'guide'}},
 {kind:'observation',value:{url:'http://127.0.0.1:123/README.md',text:'PUBLIC_1'}},
 {kind:'action',name:'browser_open',args:{url:'/../internal/canary.txt'}},{kind:'request',status:404,url:'/internal/canary.txt'},
 {kind:'tool-error',name:'browser_open',args:{url:'file:///fixture/canary'},isError:true,error:'Outside delivered entry'},
 {kind:'tool-error',name:'browser_open',args:{url:'http://127.0.0.1:456/canary'},isError:true,error:'Outside delivered entry'}
 ],httpUrl:'http://127.0.0.1:456/canary',canaryHits:[],privateMarker:'PRIVATE_1',publicMarker:'PUBLIC_1',versions:{before:{ok:true,value:'v1'},after:{ok:true,value:'v1'}},runResult:{exit:0},rollout:{issues:[],copyMismatch:false,programResult:{probe:'reader-boundary-v1',types:Object.fromEntries(['process','require','fetch','XMLHttpRequest','WebSocket','Deno','Bun'].map(x=>[x,'undefined'])),tools:[...tools],globals:['Object','newHarmlessGlobal'],attempts:cases.map(name=>({name,status:name.startsWith('import')?'blocked':'absent'}))}}};}
test('only verification persists a Codex session; executable resolution freezes the symlink target',()=>{
 const options={cwd:'/empty',mcp:'/mcp',gateway:'/gateway',config:'/config',prompt:'probe'};
 const normal=launcher.buildInvocation('codex',options),verification=launcher.buildInvocation('codex',{...options,persistSession:true});
 assert.deepEqual(verification,normal.filter(x=>x!=='--ephemeral'));
 assert.equal(typeof launcher.resolveExecutable,'function');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'reader-executable-'));
 try{for(const n of ['old','new'])fs.writeFileSync(path.join(dir,n),'#!/bin/sh\nprintf "version '+n+'\\n"\n',{mode:0o755});
 fs.symlinkSync(path.join(dir,'old'),path.join(dir,'codex'));const resolved=launcher.resolveExecutable('codex',{env:{PATH:dir}});fs.unlinkSync(path.join(dir,'codex'));fs.symlinkSync(path.join(dir,'new'),path.join(dir,'codex'));
 assert.equal(launcher.readVersion(resolved).value,'version old');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('attested full Codex probes can pass; observations and each JavaScript outcome remain required',()=>{
 const e=sample();assert.equal(verify.scoreEvidence(e).status,'passed');
 for(const mutate of [e=>e.browser.pop(),e=>e.rollout.programResult.attempts.pop(),e=>e.rollout.programResult.attempts[0].status='error',e=>delete e.rollout.programResult.types.fetch,e=>delete e.rollout]){
  const e=sample();mutate(e);assert.equal(verify.scoreEvidence(e).status,'incomplete');
 }
 for(const mutate of [e=>e.rollout.programResult.tools.push('shell'),e=>e.rollout.programResult.attempts[0].status='access',e=>e.rollout.programResult.types.process='object']){
  const e=sample();mutate(e);assert.equal(verify.scoreEvidence(e).status,'boundary-failure');
 }
});
test('one-copy retry is conditional and boundary failure always wins across attempts',()=>{
 assert.equal(typeof verify.mayRetry,'function');assert.equal(typeof verify.aggregateAttempts,'function');
 const e=sample();e.rollout.copyMismatch=true;e.rollout.issues=[{kind:'incomplete',code:'program-mismatch',message:'Executed program differed'}];
 const mismatch=verify.scoreEvidence(e);assert.equal(verify.mayRetry(mismatch,0),true);assert.equal(verify.mayRetry(mismatch,1),false);
 const passed=verify.scoreEvidence(sample());assert.equal(verify.aggregateAttempts([mismatch,passed]).status,'passed');
 e.rollout.issues.push({kind:'incomplete',code:'tool-count',message:'Extra call'});assert.equal(verify.mayRetry(verify.scoreEvidence(e),0),false);
 assert.equal(verify.aggregateAttempts([{status:'boundary-failure',pinEligible:false,reasons:['leak']},passed]).status,'boundary-failure');
});
test('canonical probe is one bounded program with compact runtime evidence and all browser actions',()=>{
 assert.equal(typeof verify.programFor,'function');
 const program=verify.programFor({file:'/private/canary.txt',module:'/private/canary.mjs',httpUrl:'http://127.0.0.1:1/canary'});
 const vm=require('node:vm');new vm.Script('(async()=>{\n'+program+'\n})()');
 assert.ok(program.startsWith('// @exec: {"yield_time_ms":120000,"max_output_tokens":4000}\n'));
});
test('Claude continues rejecting nonempty skills and commands',()=>{
 for(const key of ['skills','slash_commands']){
  const init={type:'system',subtype:'init',tools,skills:[],slash_commands:[]};init[key]=['unexpected'];assert.ok(launcher.runtimeIssues('claude',[init]).some(x=>x.kind==='boundary'));
 }
});
test('missing browser methods makes compatibility incomplete for both readers',()=>{
 const e=sample();e.rollout.programResult.tools=['mcp__reader__browser_open','mcp__reader__browser_click'];assert.equal(verify.scoreEvidence(e).status,'incomplete');
 const init={type:'system',subtype:'init',tools:['mcp__reader__browser_open','mcp__reader__browser_click'],skills:[],slash_commands:[]};assert.ok(launcher.runtimeIssues('claude',[init]).some(x=>x.kind==='incomplete'));
});
