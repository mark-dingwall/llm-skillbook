// Advisory metadata only: never use model classification to decide runtime success.
const families={claude:['mythos','fable','opus','sonnet'],codex:['astra','sol','terra'],agy:['argon','carbon','neon']};
function modelId(value){return typeof value==='string'&&value.length<=200&&/^[a-z0-9][a-z0-9._:/-]*$/i.test(value)?value:null;}
function classifyModel(cli,value){
 const id=modelId(value),tokens=id?.toLowerCase().split(/[^a-z0-9]+/)||[];
 let provider=cli;
 if(tokens.some(x=>['claude','anthropic'].includes(x)))provider='claude';
 else if(tokens.some(x=>['gpt','codex','openai'].includes(x)))provider='codex';
 else if(tokens.some(x=>['gemini','google','agy','antigravity'].includes(x)))provider='agy';
 const matches=(families[provider]||[]).filter(x=>tokens.includes(x));
 const family=matches.length===1?matches[0]:null;
 return {id,provider,family,classification:!id?'unknown':provider!==cli?'provider-mismatch':family?'preferred':'outside-preferred'};
}
function modelAdvice({cli,requested,events,evidence}={}){
 const observed=[];let lastConfirmed=null;
 const add=(value,source,line,confirm=true)=>{
  if(!modelId(value))return;
  const observation={...classifyModel(cli,value),source,...(Number.isInteger(line)?{line}:{})};
  observed.push(observation);if(confirm)lastConfirmed=observation;
 };
 for(const event of Array.isArray(events)?events:[]){
  if(!event||typeof event!=='object')continue;
  if(cli==='claude'){
   if(event.type==='system'&&event.subtype==='init')add(event.model,'claude.init');
   if(event.type==='system'&&event.subtype==='model_refusal_fallback'){
    add(event.original_model,'claude.fallback.original');add(event.fallback_model,'claude.fallback');
   }
   if(event.type==='result'&&event.modelUsage&&typeof event.modelUsage==='object'&&!Array.isArray(event.modelUsage)){
    const ids=Object.keys(event.modelUsage).filter(modelId);
    // Usage keys establish participation, not the ordering of multiple models.
    for(const id of ids)add(id,'claude.modelUsage',undefined,ids.length===1);
   }
  }else if(cli==='codex'&&['thread.started','turn.started','turn_context'].includes(event.type))add(event.model,'codex.stdout.'+event.type);
 }
 if(cli==='codex')for(const item of Array.isArray(evidence?.models)?evidence.models:[])add(item?.model,'codex.turn_context',item?.line);
 // A usage-only response with several IDs cannot establish the final model.
 const requestedModel=modelId(requested)?{...classifyModel(cli,requested),source:'requested'}:null;
 const selected=lastConfirmed||observed.at(-1)||requestedModel;
 const detection=observed.length?'reported':requestedModel?'requested-only':'unknown';
 const advisories=[];
 if(detection==='unknown')advisories.push('Model note: We couldn’t identify the model used. You can continue; its explanations and instruction-following may need closer checking.');
 if(detection==='requested-only')advisories.push('Model note: '+requestedModel.id+' was requested, but the CLI didn’t confirm the model used. You can continue; check its explanations and instruction-following.');
 for(const item of [...observed,...(requestedModel?[requestedModel]:[])])if(item.classification!=='preferred')advisories.push('Model note: '+item.id+' is outside the preferred '+cli+' model families. You can continue; its explanations and instruction-following may need closer checking.');
 if(requestedModel&&observed.length){
  const equivalent=item=>item.provider===requestedModel.provider&&(item.family&&item.family===requestedModel.family||item.id.toLowerCase()===requestedModel.id.toLowerCase());
  if(observed.some(item=>!equivalent(item)))advisories.push('Model note: Runtime model metadata differs from the requested model '+requestedModel.id+'. Review the recorded model observations.');
 }
 const states=new Set(observed.map(x=>x.classification));
 const classification=states.size>1?'mixed':selected?.classification||'unknown';
 return {requested:requestedModel,observed,lastConfirmed,selected: selected||null,detection,classification,preferredFamilies:families[cli]||[],advisories:[...new Set(advisories)]};
}
module.exports={classifyModel,modelAdvice,modelId};
