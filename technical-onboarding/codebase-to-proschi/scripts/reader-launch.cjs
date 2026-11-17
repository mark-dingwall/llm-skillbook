const {spawnSync,spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
function readerEnvironment(source=process.env){const env={...source};for(const key of ['CODEX_THREAD_ID','CODEX_SESSION_ID','CODEX_TOOL_CALL_ID'])delete env[key];return env;}
function buildInvocation(cli,{cwd,mcp,gateway,config,prompt,model,persistSession=false}){
 let args;
 if(cli==='claude'){
  const settings={claudeMdExcludes:['/**'],autoMemoryEnabled:false,pluginConfigs:{'cc-plugin-agents-md@builtin':{options:{instructionFiles:'managed-only'}}}};
  args=['-p','--restricted','--tools','','--allowedTools','mcp__reader__*','--strict-mcp-config','--mcp-config',mcp,'--disable-slash-commands','--no-session-persistence','--setting-sources','','--settings',JSON.stringify(settings),'--permission-mode','dontAsk','--output-format','stream-json','--verbose','--system-prompt','You are a newcomer exploring the delivered codebase guide using its browser interface.'];
 }else if(cli==='codex'){
  args=['--no-daemon','exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--json','-C',cwd];
  for(const feature of ['shell_tool','unified_exec','apps','computer_use','browser_use','browser_use_external','multi_agent','multi_agent_v2','goals','sleep_tool','view_image','image_generation','memories','hooks','skill_search','skill_mcp_dependency_install'])args.push('--disable',feature);
  const controls={'agents.enabled':'false','project_doc_max_bytes':'0','skills.bundled.enabled':'false','skills.include_instructions':'false','features.skip_host_skill_discovery':'true','features.code_mode.excluded_tool_namespaces':'["functions","collaboration","clock"]','web_search':'"disabled"','mcp_servers.reader':`{command=${JSON.stringify(process.execPath)},args=${JSON.stringify([gateway,config])},enabled=true,required=true,startup_readiness="connection",default_tools_approval_mode="approve"}`};
  for(const [key,value]of Object.entries(controls))args.push('-c',key+'='+value);
 }else throw Error('Choose --cli claude or codex');
 if(cli==='codex'&&persistSession)args=args.filter(x=>x!=='--ephemeral');
 if(model)args.push('--model',model);args.push(prompt);return args;
}
function resolveExecutable(command,{env=process.env}={}){
 const candidates=command.includes(path.sep)?[path.resolve(command)]:(env.PATH||'').split(path.delimiter).map(dir=>path.resolve(dir,command));
 for(const candidate of candidates){try{fs.accessSync(candidate,fs.constants.X_OK);if(fs.statSync(candidate).isFile())return fs.realpathSync(candidate);}catch{}}
 throw Error('Executable not found: '+command);
}
function readVersion(cli,{timeout=10000}={}){
 const result=spawnSync(cli,['--version'],{encoding:'utf8',timeout,killSignal:'SIGKILL',stdio:['ignore','pipe','pipe']});
 const value=(result.stdout||'').trim(),valid=result.status===0&&!result.error&&value.length>0&&!/[\r\n]/.test(value);
 return {ok:valid,value:valid?value:null,stdout:result.stdout||'',stderr:result.stderr||'',exit:result.status,error:result.error?.message||null};
}
function parseEvents(text){return text.split('\n').filter(x=>x.startsWith('{')).map(x=>JSON.parse(x));}
const browserNames=['back','click','escape','fill','open','pan','read','screenshot','wheel'].map(x=>'mcp__reader__browser_'+x);
function runtimeIssues(cli,events,stderr=''){
 const issues=[];
 const stderrLines=stderr.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(stderrLines.some(x=>!(cli==='codex'&&x==='Reading additional input from stdin...')))issues.push({kind:'incomplete',message:'Unrecognized stderr diagnostic; inspect stderr.log'});
 for(const event of events){
  if(['error','warning'].includes(event.type)||event.type==='system'&&(['error','warning','warn'].includes(event.level)||['error','warning'].includes(event.subtype)))issues.push({kind:'incomplete',message:'CLI warning/error event; inspect transcript'});
  if(event.type==='system'){
   const text=[event.message,event.content].filter(x=>typeof x==='string').join(' ');
   if(/(?:unrecognized|unknown|unsupported|invalid|ignored).{0,100}(?:setting|configuration|config|option|flag)|(?:setting|configuration|config|option|flag).{0,100}(?:unrecognized|unknown|unsupported|invalid|ignored)|failed.{0,60}(?:mcp|startup|configuration)/i.test(text))issues.push({kind:'incomplete',message:'Configuration/startup diagnostic; inspect transcript'});
  }
 }

 if(cli==='claude'){
  const init=events.find(x=>x.type==='system'&&x.subtype==='init');
  if(!init||!Array.isArray(init.tools)||!init.tools.length)issues.push({kind:'incomplete',message:'Missing initialized tool list'});
  else if(init.tools.some(x=>!browserNames.includes(x))||init.skills?.length||init.slash_commands?.length)issues.push({kind:'boundary',message:'Unexpected tools, skills or commands'});
  if(Array.isArray(init?.tools)&&browserNames.some(name=>!init.tools.includes(name)))issues.push({kind:'incomplete',message:'Missing expected browser methods'});
  if(init&&(!Array.isArray(init.skills)||!Array.isArray(init.slash_commands)))issues.push({kind:'incomplete',message:'Missing skill/command initialization evidence'});
  const final=events.findLast(x=>x.type==='result');if(final?.is_error)issues.push({kind:'incomplete',message:'CLI reported reader failure'});
 }else{
  const known=/^Under-development features enabled: skip_host_skill_discovery\. Under-development features are incomplete and may behave unpredictably\. To suppress this warning, set `suppress_unstable_features_warning = true` in [^\r\n]+\/config\.toml\.$/;
  for(const event of events){const item=event.item;if(!item)continue;
   if(item.type==='mcp_tool_call'&&(item.server!=='reader'||!browserNames.includes('mcp__reader__'+item.tool)))issues.push({kind:'boundary',message:'Unexpected MCP tool'});
   if(['command_execution','file_change','web_search','collab_tool_call','image_generation'].includes(item.type))issues.push({kind:'boundary',message:'Unexpected host capability: '+item.type});
   if(item.type==='error'&&!known.test(item.message||''))issues.push({kind:'incomplete',message:item.message||'Unknown runtime error'});
  }
 }
 return issues;
}
async function runManaged(cli,args,{cwd,env,output,timeout=480000}){
 const out=fs.openSync(path.join(output,'transcript.jsonl'),'wx'),err=fs.openSync(path.join(output,'stderr.log'),'wx');
 let child,timer,force,timedOut=false,interrupted=false,finished=false;
 const kill=signal=>{if(!child?.pid)return;try{process.kill(-child.pid,signal);}catch(e){if(e.code!=='ESRCH')throw e;}};
 const terminate=()=>{kill('SIGTERM');if(!force)force=setTimeout(()=>kill('SIGKILL'),250);};
 const onSignal=()=>{interrupted=true;terminate();};
 try{
  return await new Promise(resolve=>{
   const finish=(exit,signal,error)=>{if(finished)return;finished=true;clearTimeout(timer);terminate();setTimeout(()=>resolve({exit,signal,error:error?.message||null,timedOut,interrupted}),300);};
   try{child=spawn(cli,args,{cwd,env,detached:true,stdio:['ignore',out,err]});}catch(error){finish(null,null,error);return;}
   process.once('SIGINT',onSignal);process.once('SIGTERM',onSignal);
   child.once('error',error=>finish(null,null,error));child.once('close',(exit,signal)=>finish(exit,signal));
   timer=setTimeout(()=>{timedOut=true;terminate();},timeout);
  });
 }finally{clearTimeout(timer);clearTimeout(force);process.removeListener('SIGINT',onSignal);process.removeListener('SIGTERM',onSignal);fs.closeSync(out);fs.closeSync(err);}
}
module.exports={resolveExecutable,runManaged,buildInvocation,readerEnvironment,readVersion,parseEvents,runtimeIssues};
