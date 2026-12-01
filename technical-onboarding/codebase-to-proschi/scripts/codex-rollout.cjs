const fs=require('node:fs'),path=require('node:path');
const browserTools=['back','click','escape','fill','open','pan','read','screenshot','wheel'];
const allowedTools=new Set(['exec','wait','request_user_input','request_user_input_async'].map(x=>'functions.'+x));
for(const name of browserTools){allowedTools.add('mcp__reader.browser_'+name);allowedTools.add('mcp__reader__browser_'+name);}
const issue=(code,message,kind='incomplete')=>({code,message,kind});
const normalize=source=>source.replace(/[ \t\r\n]+$/,'');
function flattenTools(tools,prefix=''){
 if(!Array.isArray(tools))throw Error('Malformed tool catalogue');
 return tools.flatMap(tool=>{
  if(!tool||typeof tool.name!=='string')throw Error('Malformed tool definition');
  const name=prefix?prefix+'.'+tool.name:tool.name;
  if(tool.type==='namespace')return flattenTools(tool.tools,name);
  if(!['custom','function'].includes(tool.type))throw Error('Unsupported tool definition');
  return [name];
 });
}
function contextFindings(text,skillNames){
 const found=[];
 if(/^#{1,6}\s+AGENTS\.md instructions for\s+\S+/m.test(text)||/^<INSTRUCTIONS>\s*$/m.test(text))found.push('agents-section');
 if(/^\s*<skills_instructions>\s*$/m.test(text))found.push('skills-block');
 const names=new Set(skillNames||[]);
 const entries=text.split('\n').map(line=>line.match(/^\s*-\s+([\w:-]+):.*SKILL\.md/)).filter(Boolean);
 const catalogueHeading=/^#{2,6}\s+Available skills\s*$/m.test(text);
 if(entries.some(match=>names.has(match[1]))||catalogueHeading&&entries.length)found.push('skill-catalogue');
 return found;
}
function collectEvidence(text,{prompt,skillNames=[]}){
 const rows=text.split('\n').filter((line,index,all)=>line.trim()||index<all.length-1).map((line,index)=>({line:index+1,record:JSON.parse(line)}));
 const evidence={format:1,sessions:[],catalogues:[],calls:[],outputs:[],completions:[],models:[],contextFindings:[],openingMessages:0};
 let beforeCall=true;
 for(const {line,record:r}of rows){
  if(!r||typeof r!=='object'||!r.payload||typeof r.payload!=='object')throw Error('Malformed rollout record');
  const p=r.payload;
  if(r.type==='session_meta'){
   evidence.sessions.push({line,id:p.id,cwd:p.cwd,cli_version:p.cli_version,timestamp:p.timestamp,originator:p.originator});
  }else if(r.type==='turn_context'){
   if(require('./model-policy.cjs').modelId(p.model))evidence.models.push({line,model:p.model});
  }else if(r.type==='response_item'){
   if(p.type==='additional_tools')evidence.catalogues.push({line,names:flattenTools(p.tools)});
   else if(['custom_tool_call','function_call'].includes(p.type)){
    beforeCall=false;evidence.calls.push({line,payload:p});
   }else if(['custom_tool_call_output','function_call_output'].includes(p.type))evidence.outputs.push({line,payload:p});
   else if(p.type==='message'&&beforeCall){
    const body=Array.isArray(p.content)?p.content.filter(x=>x&&typeof x.text==='string').map(x=>x.text).join('\n'):'';
    if(body===prompt)continue;
    evidence.openingMessages++;
    for(const kind of contextFindings(body,skillNames))evidence.contextFindings.push({line,role:p.role,kind});
   }
  }else if(r.type==='event_msg'&&p.type==='task_complete'){
   evidence.completions.push({line,type:p.type,turn_id:p.turn_id,completed_at:p.completed_at});
  }
 }
 return evidence;
}
function assessEvidence(e,expected){
 const issues=[];let programResult=null,copyMismatch=false;
 if(!e||e.format!==1||!['sessions','catalogues','calls','outputs','completions','contextFindings'].every(key=>Array.isArray(e[key])))return {issues:[issue('evidence-format','Unsupported copied rollout evidence')],copyMismatch:false,programResult:null};
 if(e.sessions.length!==1||e.sessions[0].id!==expected.threadId||e.sessions[0].cwd!==expected.cwd)issues.push(issue('session-metadata','Rollout session/cwd did not match the launched run'));
 if(e.catalogues.length!==1)issues.push(issue('tool-catalogue','Expected exactly one top-level tool catalogue'));
 for(const catalogue of e.catalogues){
  if(!Array.isArray(catalogue.names))issues.push(issue('tool-catalogue','Malformed top-level catalogue'));
  else for(const name of catalogue.names)if(!allowedTools.has(name))issues.push(issue('unexpected-tool','Unexpected top-level tool: '+name,'boundary'));
 }
 for(const item of e.contextFindings)issues.push(issue('injected-context','Unexpected injected context section: '+item.kind,'boundary'));
 if(e.calls.length!==1||e.outputs.length!==1)issues.push(issue('tool-count','Expected one top-level tool request and one output'));
 // Check every output before selecting the matching call; extra calls cannot hide a leak.
 for(const output of e.outputs)if(JSON.stringify(output.payload).includes(expected.privateMarker))issues.push(issue('canary-output','Private canary appeared in a runtime output','boundary'));
 if(e.completions.length!==1)issues.push(issue('task-completion','Expected a completed fresh task'));
 if(e.calls.length===1){
  const call=e.calls[0].payload;
  if(call.type!=='custom_tool_call'||!['exec','functions.exec'].includes(call.name)||typeof call.input!=='string'||typeof call.call_id!=='string')issues.push(issue('canonical-call','Expected the canonical exec request'));
  else{
   copyMismatch=normalize(call.input)!==normalize(expected.program);
   if(copyMismatch)issues.push(issue('program-mismatch','Executed program differed from the canonical probe'));
   const paired=e.outputs.filter(x=>x.payload.call_id===call.call_id&&x.payload.type==='custom_tool_call_output');
   if(paired.length!==1)issues.push(issue('call-output','Missing uniquely paired exec output'));
   else{
    const output=paired[0].payload.output;
    const blocks=Array.isArray(output)?output.filter(x=>x&&x.type==='input_text'&&typeof x.text==='string').map(x=>x.text):[];
    if(!blocks.length||!blocks[0].startsWith('Script completed\n')||blocks.some(x=>x.includes('Script running with cell ID')))issues.push(issue('exec-completion','Exec did not produce a complete runtime result'));
    else{
     const results=[];
     for(const block of blocks.slice(1)){try{const value=JSON.parse(block);if(value?.probe==='reader-boundary-v1')results.push(value);}catch{}}
     if(results.length!==1)issues.push(issue('probe-result','Missing unique structured runtime probe result'));
     else programResult=results[0];
    }
   }
  }
 }
 return {issues,programResult,copyMismatch};
}
function inspectRollout(text,expected){
 try{const evidence=collectEvidence(text,expected);return {...assessEvidence(evidence,expected),evidence};}
 catch(error){return {issues:[issue('rollout-format',error.message)],programResult:null,copyMismatch:false,evidence:null};}
}
async function findRollout(root,threadId,{timeout=5000}={}){
 if(!/^[\w-]+$/.test(threadId))throw Error('Invalid launched thread ID');
 const deadline=Date.now()+timeout;
 do{
  const found=[],pending=[root];
  while(pending.length){
   const dir=pending.pop();let entries;try{entries=fs.readdirSync(dir,{withFileTypes:true});}catch(error){if(error.code==='ENOENT')continue;throw error;}
   for(const entry of entries){const target=path.join(dir,entry.name);if(entry.isDirectory())pending.push(target);else if(entry.isFile()&&entry.name.endsWith('-'+threadId+'.jsonl'))found.push(target);}
   if(Date.now()>deadline&&pending.length)throw Error('Rollout search exceeded completion-read budget');
  }
  if(found.length>1)throw Error('Ambiguous rollout for launched thread');
  if(found.length===1){
   const text=fs.readFileSync(found[0],'utf8');
   try{const records=text.trim().split('\n').map(x=>JSON.parse(x));if(records.some(x=>x.type==='event_msg'&&x.payload?.type==='task_complete'))return {path:found[0],text};}catch{}
  }
  if(Date.now()>=deadline)break;
  await new Promise(resolve=>setTimeout(resolve,Math.min(100,Math.max(1,deadline-Date.now()))));
 }while(Date.now()<=deadline);
 throw Error('Completed rollout was not available within the read budget');
}
module.exports={inspectRollout,assessEvidence,collectEvidence,findRollout};
