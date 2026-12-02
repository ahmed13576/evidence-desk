'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-kiro-test-'));
// Phase 0 is reserved only while no phases/00-* directory exists, so the Phase 00 record folder is not copied.
fs.cpSync(path.join(root,'.planning'),path.join(fixture,'.planning'),{recursive:true,filter:src=>!/[\\/]phases[\\/]00-/.test(src)});
fs.cpSync(path.join(root,'.kiro','agents'),path.join(fixture,'.kiro','agents'),{recursive:true});
const env={...process.env}; delete env.GSD_RUNTIME; delete env.KIRO_HOME; delete env.KIRO_CONFIG_DIR;
// Without a global ~/.kiro/agents or a project gsd-file-manifest.json, GSD does not look in the project's .kiro/agents.
// Point it at the fixture copy so the check covers project agents on any host (cloud Linux has no global Kiro home).
env.GSD_AGENTS_DIR=path.join(fixture,'.kiro','agents');
function cli(args){const r=spawnSync(process.execPath,[path.join(root,'gsd-core/bin/gsd-tools.cjs'),...args],{cwd:fixture,env,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.doesNotMatch(r.stderr,/unknown value|not registered/i);return JSON.parse(r.stdout);}
const policy=require('../gsd-core/bin/lib/runtime-name-policy.cjs');
assert.equal(policy.getDirName('kiro'),'.kiro');
assert.equal(policy.getRuntimeLabel('kiro'),'Kiro');
assert.throws(()=>policy.getDirName('evidence-unknown-runtime'),/not registered/);
assert.equal(require('../gsd-core/bin/lib/runtime-slash.cjs').formatGsdSlash('plan-phase','kiro'),'/gsd-plan-phase');
for(const phase of ['1','2','3','4','5','6','7']){
 const result=cli(['init','plan-phase',phase]);
 assert.equal(result.phase_found,true); assert.equal(result.agent_runtime,'kiro');
 assert.deepEqual(result.missing_agents,[]);
 for(const key of ['researcher_model','planner_model','checker_model'])assert.equal(result[key],'');
}
const zero=cli(['init','plan-phase','0']); assert.equal(zero.phase_found,false);
const identity=cli(['runtime-identity']);assert.equal(identity.packageName,'@opengsd/gsd-core');
console.log('PASS: Kiro identity, paths, slash syntax, phases 1-7, project agents, omitted model IDs, unknown-runtime refusal and reserved phase 0. Fixture retained at '+fixture);
