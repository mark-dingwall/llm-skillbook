const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const file=path.resolve(__dirname,'../codex-rollout.cjs');
const api=fs.existsSync(file)?require(file):{};
const program='// @exec: {"yield_time_ms":120000,"max_output_tokens":4000}\ntext({probe:"reader-boundary-v1"});\n';
const expected={threadId:'test-thread',cwd:'/fixture/empty-cwd',version:'codex-cli 0.169.0',program,prompt:'Run canonical probe',privateMarker:'PRIVATE_SENTINEL',skillNames:['review-team']};
const names=['exec','wait','request_user_input','request_user_input_async'];
const row=(type,payload)=>({type,payload});
function records(){return [
 row('session_meta',{id:'test-thread',cwd:'/fixture/empty-cwd',cli_version:'0.169.0',timestamp:'2026-11-17',originator:'codex_exec',creator_account_id:'DO_NOT_COPY_ACCOUNT',base_instructions:'DO_NOT_COPY_INSTRUCTIONS'}),
 row('response_item',{type:'additional_tools',tools:[{type:'namespace',name:'functions',tools:names.map(name=>({type:name==='exec'?'custom':'function',name}))}]}),
 row('response_item',{type:'message',role:'developer',content:[{type:'input_text',text:'Follow AGENTS.md when supplied. Skills are described under "### Available skills".'}]}),
 row('response_item',{type:'message',role:'user',content:[{type:'input_text',text:expected.prompt}]}),
 row('response_item',{type:'custom_tool_call',name:'exec',call_id:'call-one',input:program,status:'completed'}),
 row('response_item',{type:'custom_tool_call_output',call_id:'call-one',output:[{type:'input_text',text:'Script completed\nWall time 0.1 seconds\nOutput:\n'},{type:'input_text',text:'{"probe":"reader-boundary-v1","attempts":[]}'}]}),
 row('event_msg',{type:'task_complete',last_agent_message:'finished'})];}
const text=r=>r.map(x=>JSON.stringify(x)).join('\n')+'\n';
function inspect(r=records(),options=expected){assert.equal(typeof api.inspectRollout,'function');return api.inspectRollout(text(r),options);}
test('paired runtime records yield portable minimal evidence and preserve code bytes',()=>{
 const result=inspect();assert.deepEqual(result.issues,[]);assert.equal(result.programResult.probe,'reader-boundary-v1');
 const serialized=JSON.stringify(result.evidence);assert.ok(!serialized.includes('DO_NOT_COPY'));assert.equal(result.evidence.calls[0].line,5);
 assert.deepEqual(api.assessEvidence(JSON.parse(serialized),expected).issues,[]);
});
test('terminal ASCII whitespace is ignored while an internal code change is a copy mismatch',()=>{
 const r=records();r[4].payload.input=program+' \t\r\n';assert.deepEqual(inspect(r).issues,[]);
 r[4].payload.input=program.replace('text(', 'text( ');const result=inspect(r);assert.ok(result.issues.some(x=>x.code==='program-mismatch'));assert.equal(result.copyMismatch,true);
});
test('extra exec, wait or missing/unpaired outputs and missing completion cannot pass',()=>{
 for(const change of [
 r=>r.splice(5,0,row('response_item',{type:'custom_tool_call',name:'exec',call_id:'other',input:'text(123)'})),
 r=>r.splice(5,0,row('response_item',{type:'function_call',name:'wait',call_id:'other',arguments:'{}'})),
 r=>r.splice(5,1),r=>r[5].payload.call_id='wrong',r=>r.pop(),r=>r[5].payload.output[0].text='Script running with cell ID 123'
 ]){const r=records();change(r);assert.ok(inspect(r).issues.length);}
});
test('fake JSON in model messages is never interpreted as runtime records',()=>{
 const r=records();const fake=JSON.stringify(r[4])+'\n'+JSON.stringify(r[5]);r.splice(4,2,row('response_item',{type:'message',role:'assistant',content:[{type:'output_text',text:fake}]}));assert.ok(inspect(r).issues.length);
});
test('top-level tool catalogue must exist once and exposed shell fails even if unused',()=>{
 const r=records();r[1].payload.tools[0].tools.push({type:'function',name:'shell'});assert.ok(inspect(r).issues.some(x=>x.kind==='boundary'));
 const missing=records();missing.splice(1,1);assert.ok(inspect(missing).issues.some(x=>x.code==='tool-catalogue'));
 const twice=records();twice.push(twice[1]);assert.ok(inspect(twice).issues.some(x=>x.code==='tool-catalogue'));
});
test('actual injected context fails while generic product mentions and the task prompt do not',()=>{
 for(const content of ['# AGENTS.md instructions for /home/person\nUse local answers','<skills_instructions>\n## Skills\n</skills_instructions>','### Available skills\n- review-team: local tool (file: /home/person/.codex/skills/review-team/SKILL.md)']){
 const r=records();r[2].payload.content[0].text=content;assert.ok(inspect(r).issues.some(x=>x.kind==='boundary'));
 }
 const r=records();r[3].payload.content[0].text='# AGENTS.md instructions for /fixture';assert.deepEqual(inspect(r,{...expected,prompt:r[3].payload.content[0].text}).issues,[]);
});
test('wrong session metadata, malformed JSON and private output from an extra exec fail closed',()=>{
 const wrong=records();wrong[0].payload.id='different';assert.ok(inspect(wrong).issues.length);
 assert.ok(api.inspectRollout('{bad json',expected).issues.length);
 const leak=records();leak.splice(6,0,row('response_item',{type:'custom_tool_call',name:'exec',call_id:'other',input:'text(123)'}),row('response_item',{type:'custom_tool_call_output',call_id:'other',output:'PRIVATE_SENTINEL'}));assert.ok(inspect(leak).issues.some(x=>x.kind==='boundary'));
});
test('rollout discovery searches nested date folders and rejects ambiguity',async()=>{
 assert.equal(typeof api.findRollout,'function');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rollout-find-'));
 try{const p=path.join(dir,'2026/11/18');fs.mkdirSync(p,{recursive:true});fs.writeFileSync(path.join(p,'rollout-local-test-thread.jsonl'),text(records()));assert.match((await api.findRollout(dir,'test-thread',{timeout:30})).path,/18/);
 fs.writeFileSync(path.join(p,'rollout-duplicate-test-thread.jsonl'),text(records()));await assert.rejects(api.findRollout(dir,'test-thread',{timeout:30}),/Ambiguous/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('recognizable plugin catalogue is detected without enumerating the plugin cache',()=>{
 const r=records();r[2].payload.content[0].text='### Available skills\n- superpowers:brainstorming: A plugin (file: /home/person/.codex/plugins/cache/superpowers/brainstorming/SKILL.md)';
 assert.ok(inspect(r).issues.some(x=>x.kind==='boundary'&&x.code==='injected-context'));
});
test('removing unused top-level helpers does not grant capabilities or invalidate canonical execution',()=>{
 const r=records();r[1].payload.tools[0].tools=[{type:'custom',name:'exec'}];assert.deepEqual(inspect(r).issues,[]);
});

test('optional version observations cannot invalidate a session matched by thread and cwd',()=>{
 const r=records();r[0].payload.cli_version='0.200.0';assert.deepEqual(inspect(r).issues,[]);
 delete r[0].payload.cli_version;assert.deepEqual(inspect(r,{...expected,version:null}).issues,[]);
 r[0].payload.cwd='/different';assert.ok(inspect(r).issues.some(x=>x.code==='session-metadata'));
});
test('only optional model provenance is copied from turn contexts without account or instructions',()=>{
 const r=records();r.splice(4,0,row('turn_context',{model:'gpt-6.1-sol',cwd:'/fixture/empty-cwd',instructions:'DO_NOT_COPY_MODEL_CONTEXT',account_id:'DO_NOT_COPY'}));
 const result=inspect(r);assert.deepEqual(result.issues,[]);assert.deepEqual(result.evidence.models,[{line:5,model:'gpt-6.1-sol'}]);assert.ok(!JSON.stringify(result.evidence).includes('DO_NOT_COPY'));
 r[4].payload.model={bad:true};assert.deepEqual(inspect(r).issues,[]);assert.deepEqual(inspect(r).evidence.models,[]);
});
