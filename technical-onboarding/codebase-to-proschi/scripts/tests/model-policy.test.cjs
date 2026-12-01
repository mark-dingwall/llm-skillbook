const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../model-policy.cjs'),api=fs.existsSync(file)?require(file):{};
test('preferred families match whole tokens in provider context across versions and effort suffixes',()=>{
 assert.equal(typeof api.classifyModel,'function');
 for(const [cli,id,family]of [
 ['claude','opus','opus'],['claude','claude-opus-5-5','opus'],['claude','CLAUDE-MYTHOS-8','mythos'],
 ['claude','fable-2','fable'],['claude','claude-sonnet-4-5','sonnet'],
 ['codex','gpt-6.1-sol','sol'],['codex','GPT-8-ASTRA-high','astra'],['codex','terra-4','terra'],
 ['agy','gemini-4-argon-medium','argon'],['agy','carbon-5','carbon'],['agy','gemini-6-neon','neon']
 ]){const result=api.classifyModel(cli,id);assert.equal(result.classification,'preferred',id);assert.equal(result.family,family);}
 for(const [cli,id]of [['codex','solar'],['codex','gpt-6.1'],['claude','haiku'],['codex','luna'],['claude','gpt-6.1-sol'],['codex','claude-opus-5'],['agy','gemini-argonite'],['codex','sol-astra']])assert.notEqual(api.classifyModel(cli,id).classification,'preferred',id);
});
test('runtime metadata wins over a requested alias without inventing a model mismatch',()=>{
 assert.equal(typeof api.modelAdvice,'function');
 const m=api.modelAdvice({cli:'claude',requested:'opus',events:[{type:'system',subtype:'init',model:'claude-opus-5-5'}]});
 assert.equal(m.requested.id,'opus');assert.equal(m.lastConfirmed.id,'claude-opus-5-5');assert.equal(m.detection,'reported');assert.deepEqual(m.advisories,[]);
 assert.equal(m.observed[0].source,'claude.init');
 const mismatch=api.modelAdvice({cli:'claude',requested:'sonnet',events:[{type:'system',subtype:'init',model:'claude-opus-5-5'}]});assert.ok(mismatch.advisories.some(x=>/requested/i.test(x)));
});
test('switch and usage observations retain nonpreferred warnings after a preferred fallback',()=>{
 const m=api.modelAdvice({cli:'claude',events:[
 {type:'system',subtype:'init',model:'claude-haiku-5'},
 {type:'system',subtype:'model_refusal_fallback',original_model:'claude-haiku-5',fallback_model:'claude-opus-5-5'},
 {type:'result',modelUsage:{'claude-haiku-5':{inputTokens:1},'claude-opus-5-5':{inputTokens:2}}}
 ]});
 assert.equal(m.lastConfirmed.id,'claude-opus-5-5');assert.equal(m.classification,'mixed');assert.ok(m.advisories.some(x=>/haiku/.test(x)));
 assert.deepEqual(new Set(m.observed.map(x=>x.id)),new Set(['claude-haiku-5','claude-opus-5-5']));
 assert.ok(m.observed.some(x=>x.source==='claude.modelUsage'));
});
test('optional model metadata is exception-safe and unknown/requested-only are advisory',()=>{
 for(const events of [undefined,null,{},[null],[{type:'system',subtype:'init',model:{bad:1}}],[{type:'result',modelUsage:'malformed'}]]){
  const m=api.modelAdvice({cli:'claude',events});assert.equal(m.detection,'unknown');assert.ok(m.advisories.length);
 }
 const requested=api.modelAdvice({cli:'codex',requested:'gpt-6.1-sol'});assert.equal(requested.detection,'requested-only');assert.equal(requested.selected.id,'gpt-6.1-sol');assert.equal(requested.lastConfirmed,null);assert.ok(requested.advisories.length);
 const bad=api.modelAdvice({cli:'codex',requested:'luna',evidence:{models:[{line:12,model:'gpt-6.1-sol'}]}});assert.equal(bad.selected.id,'gpt-6.1-sol');assert.ok(bad.advisories.some(x=>/luna/.test(x)));
});
test('Codex detection uses optional turn-context evidence or reported stdout without needing persistence',()=>{
 const m=api.modelAdvice({cli:'codex',evidence:{models:[{line:8,model:'gpt-6.1-luna'},{line:15,model:'gpt-6.1-terra'}]}});
 assert.equal(m.lastConfirmed.id,'gpt-6.1-terra');assert.ok(m.advisories.some(x=>/luna/.test(x)));assert.equal(m.observed[0].source,'codex.turn_context');
 const stdout=api.modelAdvice({cli:'codex',events:[{type:'thread.started',model:'gpt-6.1-sol'}]});assert.equal(stdout.detection,'reported');
 assert.equal(api.modelAdvice({cli:'codex',evidence:{models:'bad'}}).detection,'unknown');
});
