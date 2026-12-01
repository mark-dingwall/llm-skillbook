import fs from 'node:fs';
const shared=new URL('../../codebase-to-proschi/scripts/onboarding.mjs',import.meta.url);
if(!fs.existsSync(shared)){console.error('Requires sibling codebase-to-proschi skill for the shared delivery helper');process.exit(2);}
if(process.argv[2]==='init'&&!process.argv.includes('--tool'))process.argv.push('--tool','codeboarding');
await import(shared.href);
