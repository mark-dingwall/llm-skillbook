const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../compatibility.cjs');
const api=fs.existsSync(file)?require(file):{};
test('stable versions use numeric minimum and major boundaries, retaining raw observations',()=>{
 assert.equal(typeof api.versionAdvice,'function');
 for(const [cli,raw,preferred] of [
 ['claude','2.1.325 (Claude Code)',true],['claude','2.1.1000 (Claude Code)',true],
 ['claude','2.10.0 (Claude Code)',true],['claude','2.1.324 (Claude Code)',false],
 ['claude','3.0.0 (Claude Code)',false],['claude','2.2.0-beta (Claude Code)',false],
 ['codex','codex-cli 0.169.0',true],['codex','codex-cli 0.170.0',true],
 ['codex','codex-cli 0.168.9',false],['codex','codex-cli 1.0.0',false],
 ['codex','codex-cli 0.170.0-preview.1',false],['codex','unidentified',false],
 ['claude','2.01.325 (Claude Code)',false],['claude',null,false]
 ]){const result=api.versionAdvice(cli,{before:{ok:!!raw,value:raw},after:{ok:!!raw,value:raw}});
 assert.equal(result.recommended,preferred,raw);assert.equal(result.observations.before.value,raw);
 assert.equal(result.advisories.length>0,!preferred,raw);}
 const changed=api.versionAdvice('claude',{before:{ok:true,value:'2.1.325 (Claude Code)'},after:{ok:true,value:'2.1.326 (Claude Code)'}});
 assert.match(changed.advisories.join(' '),/changed/);
});
test('one parent warning consolidates version and model notes across retry attempts',()=>{
 const {aggregateAttempts,mayRetry}=require('../verify-reader.cjs');
 const result=aggregateAttempts([
 {status:'incomplete',pinEligible:false,issues:[{code:'program-mismatch'}],advisories:['Model note: earlier luna','Version compatibility: unknown']},
 {status:'passed',pinEligible:true,issues:[],advisories:['Version compatibility: unknown']}
 ]);
 assert.equal(result.status,'passed');assert.deepEqual(result.advisories,['Model note: earlier luna','Version compatibility: unknown']);
 assert.equal(mayRetry({...result,status:'incomplete',issues:[{code:'program-mismatch'}]},0),true);
 const {spawnSync}=require('node:child_process');
 const run=spawnSync(process.execPath,['-e','require('+JSON.stringify(file)+').warn('+JSON.stringify(result.advisories)+')'],{encoding:'utf8'});
 assert.equal(run.status,0);assert.equal((run.stderr.match(/Compatibility notes:/g)||[]).length,1);assert.equal((run.stderr.match(/earlier luna/g)||[]).length,1);
});
