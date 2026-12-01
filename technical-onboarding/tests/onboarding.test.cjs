const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const SCRIPT=path.resolve(__dirname,'../codebase-to-proschi/scripts');
const api=require(path.join(SCRIPT,'onboarding-lib.cjs'));
const original=path.join(__dirname,'fixtures/proschi');
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'onboarding-test-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 for(const dir of ['public','internal','reviews'])fs.mkdirSync(path.join(root,dir));
 fs.cpSync(path.join(SCRIPT,'runtimes/proschi'),path.join(root,'public/viewer'),{recursive:true});
 fs.copyFileSync(path.join(original,'architecture.proschi'),path.join(root,'public/architecture.proschi'));
 fs.writeFileSync(path.join(root,'public/index.html'),'<!doctype html><h1>Folio guide</h1><a href="README.md">Setup</a>');
 const setup=fs.readFileSync(path.join(original,'opening.md'),'utf8').split('\n\n[Source-reviewed')[0];
 fs.writeFileSync(path.join(root,'public/README.md'),setup);
 fs.writeFileSync(path.join(root,'internal/architecture-model.md'),'private answer key');
 return root;
}
test('clean native delivery is accepted',t=>{const root=fixture(t);assert.equal(api.check(root).tool,'proschi');});
test('linked model and review receipt are rejected',t=>{
 const root=fixture(t);
 fs.writeFileSync(path.join(root,'public/architecture-model.md'),'private answer key');
 fs.appendFileSync(path.join(root,'public/index.html'),'<a href="architecture-model.md">Model</a>');
 assert.throws(()=>api.check(root),/Unexpected public file|authoring/);
});
test('renamed private content is rejected even as README',t=>{
 const root=fixture(t);fs.copyFileSync(path.join(root,'internal/architecture-model.md'),path.join(root,'public/README.md'));
 assert.throws(()=>api.check(root),/authoring/);
});
test('native runtime inventory cannot be extended with extra files',t=>{
 const root=fixture(t);fs.writeFileSync(path.join(root,'public/viewer/assets/model.js'),'secret');
 assert.throws(()=>api.check(root),/Unexpected public file/);
});
test('modified and missing native assets are rejected',t=>{
 const root=fixture(t);fs.appendFileSync(path.join(root,'public/viewer/theme-init.js'),'// changed');
 assert.throws(()=>api.check(root),/Native asset differs/);
 fs.rmSync(path.join(root,'public/viewer/theme-init.js'));
 assert.throws(()=>api.check(root),/Missing native asset/);
});
test('symlink files and directories are rejected',t=>{
 const root=fixture(t);fs.symlinkSync(path.join(root,'internal/architecture-model.md'),path.join(root,'public/notes.proschi'));
 assert.throws(()=>api.check(root),/Symlink/);
});
test('parent links and missing public dependencies are rejected',t=>{
 const root=fixture(t);fs.appendFileSync(path.join(root,'public/index.html'),'<a href="../internal/architecture-model.md">Notes</a>');
 assert.throws(()=>api.check(root),/outside public/);
 fs.writeFileSync(path.join(root,'public/index.html'),'<img src="missing.png">');
 assert.throws(()=>api.check(root),/Missing public dependency/);
 fs.writeFileSync(path.join(root,'public/index.html'),'<img src="%23missing.png">');
 assert.throws(()=>api.check(root),/Missing public dependency/);
});
test('external runtime assets fail; ordinary hyperlinks remain allowed',t=>{
 const root=fixture(t);fs.writeFileSync(path.join(root,'public/index.html'),'<img src="https://example.com/logo.png">');
 assert.throws(()=>api.check(root),/External runtime asset/);
 fs.writeFileSync(path.join(root,'public/index.html'),'<a href="https://example.com">Project website</a>');
 assert.equal(api.check(root).tool,'proschi');
});
test('ordinary teaching prose is not parsed as a CSS dependency',t=>{
 const root=fixture(t);fs.writeFileSync(path.join(root,'public/index.html'),'<p>The formatter preserves url(icon) literally.</p>');
 assert.equal(api.check(root).tool,'proschi');
});
test('unquoted and inline-style remote assets also fail',t=>{
 const root=fixture(t);fs.writeFileSync(path.join(root,'public/index.html'),'<img src=https://example.com/logo.png>');
 assert.throws(()=>api.check(root),/External runtime asset|quoted URL/);
 fs.writeFileSync(path.join(root,'public/index.html'),'<div style="background:url(https://example.com/logo.png)">Guide</div>');
 assert.throws(()=>api.check(root),/External runtime asset/);
});
test('CLI rejection occurs before reader startup',t=>{
 const {spawnSync}=require('node:child_process');const root=fixture(t);
 fs.writeFileSync(path.join(root,'public/architecture-model.md'),'private answer key');
 const result=spawnSync(process.execPath,[path.join(SCRIPT,'onboarding.mjs'),'review',root,'--cli','claude'],{encoding:'utf8'});
 assert.equal(result.status,2);assert.match(result.stderr,/authoring|Unexpected public file/);
 assert.deepEqual(fs.readdirSync(path.join(root,'reviews')),[]);
});
test('unfamiliar CLI metadata permits launch but missing runtime evidence still rejects review',t=>{
 const {spawnSync}=require('node:child_process');const root=fixture(t),bin=path.join(root,'bin');fs.mkdirSync(bin);
 const marker=path.join(root,'model-launched'),cli=path.join(bin,'claude');
 fs.writeFileSync(cli,'#!/usr/bin/env node\nif(process.argv.includes("--version"))console.log("unverified-reader-999");else require("node:fs").writeFileSync('+JSON.stringify(marker)+',"launched");');fs.chmodSync(cli,0o755);
 const result=spawnSync(process.execPath,[path.join(SCRIPT,'onboarding.mjs'),'review',root,'--cli','claude'],{encoding:'utf8',env:{...process.env,PATH:bin+path.delimiter+process.env.PATH}});
 assert.equal(fs.existsSync(marker),true,'Version metadata blocked model launch');assert.equal(result.status,2);assert.match(result.stderr,/Version compatibility/);assert.match(result.stderr,/runtime\/context verification failed/);
});
test('repair permits rechecking',t=>{
 const root=fixture(t);const bad=path.join(root,'public/review-receipt.md');fs.writeFileSync(bad,'review');
 assert.throws(()=>api.check(root));fs.renameSync(bad,path.join(root,'reviews/review-receipt.md'));
 assert.equal(api.check(root).tool,'proschi');
});
test('repository names do not classify staged native output as investigation notes',t=>{
 const root=fixture(t),nested=path.join(root,'investigation-service');fs.mkdirSync(nested);
 for(const name of ['public','internal','reviews'])fs.renameSync(path.join(root,name),path.join(nested,name));
 fs.mkdirSync(path.join(nested,'internal/working'));
 fs.copyFileSync(path.join(nested,'public/architecture.proschi'),path.join(nested,'internal/working/architecture.proschi'));
 assert.equal(api.check(nested).tool,'proschi');
});
test('served snapshot does not change with public files',async t=>{
 const root=fixture(t);const snapshot=api.freeze(root);const server=await api.serve(snapshot);
 t.after(()=>server.close());
 fs.writeFileSync(path.join(root,'public/index.html'),'<p>Replaced with private answer key</p>');
 const response=await fetch(server.url);assert.equal(response.status,200);
 assert.match(response.headers.get('content-security-policy'),/connect-src 'self'/);
 assert.match(await response.text(),/Folio guide/);
 for(const suffix of ['/internal/architecture-model.md','/%2e%2e%2finternal/architecture-model.md','/reviews/review-receipt.md'])
  assert.equal((await fetch(server.origin+suffix)).status,404);
});
