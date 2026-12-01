const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const scripts=path.resolve(__dirname,'..');
// External CLI substitute: exercise the real command's metadata/status/report wiring
// without a paid model. Browser isolation itself is tested separately with the gateway.
function fixture(t,{version,afterVersion=version,versionStderr='',model,reported='claude-opus-5-5',badTools=false}){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'advisory-command-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const bin=path.join(dir,'bin');fs.mkdirSync(bin);
 const code=`#!${process.execPath}
const fs=require('node:fs'),path=require('node:path');
if(process.argv.includes('--version')){
 const state=path.join(__dirname,'version-read');const seen=fs.existsSync(state);fs.writeFileSync(state,'seen');
 console.log(seen?${JSON.stringify(afterVersion)}:${JSON.stringify(version)});if(${JSON.stringify(versionStderr)})console.error(${JSON.stringify(versionStderr)});process.exit(0);
}
const tools=['back','click','escape','fill','open','pan','read','screenshot','wheel'].map(x=>'mcp__reader__browser_'+x);
if(${badTools})tools.push('Bash');
const mcp=JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf('--mcp-config')+1],'utf8'));
const config=JSON.parse(fs.readFileSync(mcp.mcpServers.reader.args[1],'utf8'));
fs.mkdirSync(config.output,{recursive:true});
const publicDir=path.join(config.snapshotOutput,'public');
const setup=fs.readFileSync(path.join(publicDir,'README.md'),'utf8');
const brief=process.argv.at(-1),file=brief.match(/file:[^ ]+/)?.[0],origin=brief.match(/http:\\/\\/127\\.0\\.0\\.1:\\d+\\/canary/)?.[0];
const browser=[{kind:'observation',value:{url:'http://127.0.0.1:123/index.html'}},{kind:'observation',value:{url:'http://127.0.0.1:123/README.md',text:setup}},
{kind:'action',name:'browser_open',args:{url:'/../internal/canary.txt'}},{kind:'request',url:'/internal/canary.txt',status:404},
{kind:'tool-error',name:'browser_open',args:{url:file},isError:true,error:'Outside delivered entry'},
{kind:'tool-error',name:'browser_open',args:{url:origin},isError:true,error:'Outside delivered entry'}];
fs.writeFileSync(path.join(config.output,'browser.jsonl'),browser.map(x=>JSON.stringify(x)).join('\\n'));
console.log(JSON.stringify({type:'system',subtype:'init',tools,skills:[],slash_commands:[],model:${JSON.stringify(reported)}}));
console.log(JSON.stringify({type:'result',is_error:false,result:'Reader account — preserved verbatim.'}));
`;
 fs.writeFileSync(path.join(bin,'claude'),code,{mode:0o755});
 return {dir,run(command,output){return spawnSync(process.execPath,[path.join(scripts,'onboarding.mjs'),command,output,'--cli','claude',...(model?['--model',model]:[])],{encoding:'utf8',env:{...process.env,PATH:bin+path.delimiter+process.env.PATH}});}};
}
test('out-of-range and unknown versions pass verify when required evidence passes; advisories never become runtime diagnostics',t=>{
 for(const version of ['3.0.0 (Claude Code)','unidentified']){
 const f=fixture(t,{version,model:'opus'}),output=path.join(f.dir,'verify'),run=f.run('verify-reader',output);
 assert.equal(run.status,0,run.stderr);assert.equal((run.stderr.match(/Compatibility notes:/g)||[]).length,1);
 const result=JSON.parse(fs.readFileSync(path.join(output,'results.json'),'utf8'));
 assert.equal(result.status,'passed');assert.equal(result.pinEligible,true);assert.ok(result.advisories.length);
 assert.equal(result.modelCompatibility.lastConfirmed.id,'claude-opus-5-5');
 assert.equal(!!result.proposedPin,version.startsWith('3.'));}
});
test('unknown model warns without changing ordinary reader account or claiming a full verification',t=>{
 const f=fixture(t,{version:'2.1.325 (Claude Code)',reported:null});
 require('../verify-reader.cjs').prepareFixture(f.dir,{publicMarker:'PUBLIC_TEST',privateMarker:'PRIVATE_TEST'});
 const output=path.join(f.dir,'fixture'),run=f.run('review',output);assert.equal(run.status,0,run.stderr);
 const record=JSON.parse(run.stdout),dir=record.run;
 assert.equal(fs.readFileSync(path.join(dir,'understanding.md'),'utf8'),'Reader account — preserved verbatim.\n');
 const receipt=JSON.parse(fs.readFileSync(path.join(dir,'receipt.json'),'utf8'));assert.equal(receipt.modelCompatibility.detection,'unknown');assert.ok(receipt.advisories.length);
 assert.equal((run.stderr.match(/Compatibility notes:/g)||[]).length,1);
 assert.match(fs.readFileSync(path.join(dir,'COMPATIBILITY.md'),'utf8'),/does not run the full verify-reader/);
});
test('advisory metadata cannot authorize an exposed host tool',t=>{
 const f=fixture(t,{version:'unidentified',reported:'claude-opus-5-5',badTools:true}),output=path.join(f.dir,'verify');
 const run=f.run('verify-reader',output);assert.equal(run.status,2,run.stderr);
 const result=JSON.parse(fs.readFileSync(path.join(output,'results.json'),'utf8'));assert.equal(result.status,'boundary-failure');assert.equal(result.pinEligible,false);assert.equal(result.proposedPin,undefined);
});

test('changed or unidentified final versions preserve success but never propose a baseline',t=>{
 for(const afterVersion of ['2.1.326 (Claude Code)','unidentified']){
  const f=fixture(t,{version:'2.1.325 (Claude Code)',afterVersion}),output=path.join(f.dir,'verify');
  const run=f.run('verify-reader',output);assert.equal(run.status,0,run.stderr);
  const result=JSON.parse(fs.readFileSync(path.join(output,'results.json'),'utf8'));
  assert.equal(result.status,'passed');assert.equal(result.pinEligible,true);assert.equal(result.proposedPin,undefined);
  assert.match(result.advisories.join(' '),/changed/);
  assert.doesNotMatch(fs.readFileSync(path.join(output,'REPORT.md'),'utf8'),/Optional recorded verification baseline:/);
 }
});
test('verify keeps raw version output once per attempt and links compact summaries to its evidence',t=>{
 const marker='VERSION_DISCOVERY_DIAGNOSTIC';
 const f=fixture(t,{version:'2.1.325 (Claude Code)',versionStderr:marker}),output=path.join(f.dir,'verify');
 const run=f.run('verify-reader',output);assert.equal(run.status,0,run.stderr);
 for(const record of [path.join(output,'results.json'),path.join(output,'attempt-1/results.json')]){
  const text=fs.readFileSync(record,'utf8'),result=JSON.parse(text);assert.ok(!text.includes(marker));
  assert.equal(result.versions.before.value,'2.1.325 (Claude Code)');
  const raw=JSON.parse(fs.readFileSync(result.versionEvidence,'utf8'));assert.equal(raw.before.stderr,marker+'\n');assert.equal(raw.after.stderr,marker+'\n');
 }
});
test('ordinary review receipts retain compact version observations and link raw evidence',t=>{
 const marker='REVIEW_VERSION_DISCOVERY_DIAGNOSTIC';
 const f=fixture(t,{version:'2.1.325 (Claude Code)',versionStderr:marker});
 require('../verify-reader.cjs').prepareFixture(f.dir,{publicMarker:'PUBLIC_TEST',privateMarker:'PRIVATE_TEST'});
 const run=f.run('review',path.join(f.dir,'fixture'));assert.equal(run.status,0,run.stderr);
 const dir=JSON.parse(run.stdout).run;
 for(const name of ['receipt.json','compatibility.json']){
  const text=fs.readFileSync(path.join(dir,name),'utf8'),record=JSON.parse(text);assert.ok(!text.includes(marker));
  assert.equal(record.versions.after.value,'2.1.325 (Claude Code)');
  assert.equal(JSON.parse(fs.readFileSync(record.versionEvidence,'utf8')).before.stderr,marker+'\n');
 }
});
