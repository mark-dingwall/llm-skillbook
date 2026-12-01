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
