const policy=require('./reader-versions.json');
function parseVersion(cli,raw){
 if(typeof raw!=='string')return null;
 const pattern=cli==='claude'?/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)? \(Claude Code\)$/:/^codex-cli (0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
 const match=raw.match(pattern);if(!match)return null;
 const numbers=match.slice(1,4).map(Number);if(numbers.some(x=>!Number.isSafeInteger(x)))return null;
 return {numbers,prerelease:!!match[4],raw};
}
function versionAdvice(cli,observations){
 const range=policy[cli],advisories=[];
 if(!range)throw Error('Unsupported reader CLI: '+cli);
 const minimum=range.minimum.join('.'),description='>='+minimum+' <'+(range.major+1)+'.0.0 (stable)';
 for(const [phase,observation]of Object.entries(observations)){
  const parsed=observation?.ok?parseVersion(cli,observation.value):null;
  let recommended=false;
  if(parsed){const comparison=parsed.numbers.map((value,index)=>value-range.minimum[index]).find(x=>x!==0)||0;recommended=!parsed.prerelease&&parsed.numbers[0]===range.major&&comparison>=0;}
  if(!recommended)advisories.push(parsed?'Version compatibility: '+cli+' '+observation.value+' is outside the recorded range '+description+'. You can continue; compatibility is assessed by this run’s checks.':'Version compatibility: We couldn’t identify the '+cli+' version ('+phase+'). You can continue; compatibility is assessed by this run’s checks.');
 }
 if(observations.before?.value!==observations.after?.value&&Object.hasOwn(observations,'after'))advisories.push('Version compatibility: The reported '+cli+' version changed during this run. You can continue; review the recorded observations.');
 return {cli,range:description,lastVerified:range.lastVerified,recommended:advisories.length===0,advisories:[...new Set(advisories)]};
}
function versionSummary(observations){return Object.fromEntries(Object.entries(observations).map(([phase,value])=>[phase,{ok:value?.ok===true,value:value?.value??null}]));}
function warn(advisories){if(advisories.length)console.error('Compatibility notes:\n'+[...new Set(advisories)].map(x=>'- '+x).join('\n'));}
module.exports={parseVersion,versionAdvice,versionSummary,warn};
