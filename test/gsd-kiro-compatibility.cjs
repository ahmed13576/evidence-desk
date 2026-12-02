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
// Guards added in the Phase 00 review (A03, A04, security note). Config keys are load-bearing: without them init emits Claude model aliases.
const cfg=JSON.parse(fs.readFileSync(path.join(root,'.planning','config.json'),'utf8'));
assert.equal(cfg.runtime,'kiro','config.json runtime must be kiro');
assert.equal(cfg.resolve_model_ids,'omit','config.json resolve_model_ids must be omit, or init emits model aliases');
assert.equal(cfg.model_profile,'inherit','config.json model_profile must be inherit');
// Agent frontmatter: every element of a flow-list tools: line must be quoted (an unquoted @mcp made 3 agents undispatchable).
const agentDir=path.join(root,'.kiro','agents');
for(const f of fs.readdirSync(agentDir).filter(n=>n.endsWith('.md'))){
 const m=fs.readFileSync(path.join(agentDir,f),'utf8').match(/^tools:\s*\[(.*)\]\s*$/m);
 if(m)for(const el of m[1].split(',').map(x=>x.trim()).filter(Boolean))assert.match(el,/^"[^"]*"$/,f+': unquoted tools element '+el);
}
// The descriptor must stay free of execution, permission-writing and shared-settings features unless deliberately reviewed.
const desc=require('../gsd-core/bin/lib/evidence-kiro-capability.json');
assert.equal(desc.runtime.orchestratorExec,undefined,'descriptor must not define orchestratorExec');
assert.equal(desc.runtime.permissionWriter,null);
assert.equal(desc.runtime.writesSharedSettings,false);
// The patch lives in four generated or shared files; fail with a message naming the missing layer.
const reg=require('../gsd-core/bin/lib/capability-registry.cjs');
assert.ok(reg.runtimes.kiro,'capability-registry patch missing');
assert.ok(require('../gsd-core/bin/lib/model-catalog.cjs').KNOWN_RUNTIMES.has('kiro'),'model-catalog patch missing');
assert.ok(require('../gsd-core/bin/shared/runtime-aliases.manifest.json').kiro,'alias manifest patch missing');
// --- Phase 00 repairs: clean environment, config mutations, descriptor schema and artifact-layout pins ---
// 1) Clean HOME: no personal ~/.kiro/agents fallback may be involved. Run init with an empty HOME and the project agents only.
const cleanHome=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-clean-home-'));
function cliClean(args,extraEnv,cwd){
 const e={PATH:process.env.PATH,HOME:cleanHome,USERPROFILE:cleanHome,...extraEnv};
 const r=spawnSync(process.execPath,[path.join(root,'gsd-core/bin/gsd-tools.cjs'),...args],{cwd:cwd||fixture,env:e,encoding:'utf8'});
 return {status:r.status,stderr:r.stderr,out:r.status===0?JSON.parse(r.stdout):null,raw:r.stdout};
}
assert.equal(fs.existsSync(path.join(cleanHome,'.kiro')),false,'clean HOME must have no .kiro');
const noOverride=cliClean(['init','plan-phase','1'],{});
assert.equal(noOverride.status,0,noOverride.stderr);
assert.equal(noOverride.out.agent_runtime,'kiro');
// Documented limit: without GSD_AGENTS_DIR or a project manifest, GSD looks only in ~/.kiro/agents, so every agent reads as missing.
assert.equal(noOverride.out.agents_installed,false);
assert.equal(noOverride.out.missing_agents.length,35);
const withAgents=cliClean(['init','plan-phase','1'],{GSD_AGENTS_DIR:path.join(fixture,'.kiro','agents')});
assert.deepEqual(withAgents.out.missing_agents,[]);
for(const key of ['researcher_model','planner_model','checker_model'])assert.equal(withAgents.out[key],'');
// 2) Config mutations, each in its own fixture copy. Expected values were observed, not assumed.
function mutated(configText){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-kiro-mut-'));
 fs.cpSync(path.join(fixture,'.planning'),path.join(d,'.planning'),{recursive:true});
 const c=path.join(d,'.planning','config.json');
 if(configText===null)fs.rmSync(c);else fs.writeFileSync(c,configText);
 const r=cliClean(['init','plan-phase','1'],{GSD_AGENTS_DIR:path.join(fixture,'.kiro','agents')},d);
 assert.equal(r.status,0,r.stderr);
 return [r.out.agent_runtime,r.out.researcher_model,r.out.planner_model,r.out.checker_model];
}
assert.deepEqual(mutated('{"runtime":"kiro","resolve_model_ids":"omit","model_profile":"inherit","commit_docs":true}'),['kiro','','','']);
assert.deepEqual(mutated(null),['kiro','sonnet','opus','sonnet']);                       // missing config leaks Claude aliases
assert.deepEqual(mutated('{"runtime":"kiro"}'),['kiro','sonnet','opus','sonnet']);
assert.deepEqual(mutated('{"runtime":"kiro","model_profile":"inherit"}'),['kiro','inherit','inherit','inherit']);   // literal "inherit"
assert.deepEqual(mutated('{"runtime":"kiro","resolve_model_ids":"omit","model_profile":"quality"}'),['kiro','','','']);
assert.equal(mutated('{"runtime":"claude","resolve_model_ids":"omit","model_profile":"inherit"}')[0],'claude'); // so the repo config must assert kiro
// 3) Unknown runtime is refused, and no model output is emitted, when GSD_AGENTS_DIR is NOT set.
//    OBSERVED LIMIT: setting GSD_AGENTS_DIR skips the registry check on this path, so an unknown runtime then exits 0 and echoes itself.
//    The refusal is therefore a guard for the default path only. Sessions that export GSD_AGENTS_DIR must not rely on it.
const unknown=cliClean(['init','plan-phase','1'],{GSD_RUNTIME:'evidence-unknown-runtime'});
assert.notEqual(unknown.status,0);assert.match(unknown.stderr,/not registered/);assert.equal(unknown.raw,'','no JSON may be emitted for an unknown runtime');
const unknownConfig=mutated('{"runtime":"evidence-unknown-runtime","resolve_model_ids":"omit","model_profile":"inherit"}');
assert.equal(unknownConfig[0],'evidence-unknown-runtime','pin: with GSD_AGENTS_DIR set, an unknown config runtime is NOT refused');
// 4) Descriptor vs the engine's own validator. KNOWN, DOCUMENTED GAP: the two converter names are not in the engine's allowlist.
//    Do NOT "fix" this by nulling the converters: null is rejected for skills by the layout code, and substituting an existing
//    converter would emit non-Kiro artifacts (verified in 00-VERIFICATION). This pin fails if the state changes either way.
const validator=require('../gsd-core/bin/lib/capability-validator.cjs');
const errs=validator.validateCapability(JSON.parse(JSON.stringify(reg.runtimes.kiro))).filter(e=>!/folder name/.test(e));
assert.equal(errs.length,4,'expected exactly the four known converter-name errors, got: '+errs.join(' | '));
for(const e of errs)assert.match(e,/converter "convertClaude(Command|Agent)ToKiro(Skill|Agent)" is not a known ConverterName/);
// 5) Artifact layout: resolving works, staging throws. Installation and artifact staging are therefore UNSUPPORTED and must stay so.
const lay=require('../gsd-core/bin/lib/runtime-artifact-layout.cjs');
const layout=lay.resolveRuntimeArtifactLayout('kiro',path.join(fixture,'layout-probe'),'local');
assert.deepEqual(layout.kinds.map(k=>k.kind).sort(),['agents','skills']);
for(const k of layout.kinds)assert.throws(()=>k.stage(path.join(fixture,'stage-'+k.kind)),/Unknown converter/,k.kind+' staging must refuse, not emit wrong artifacts');
assert.equal(fs.existsSync(path.join(fixture,'stage-skills')),false,'a refused stage must write nothing');
console.log('PASS: Kiro identity, paths, slash syntax, phases 1-7, project agents (clean HOME), config mutations, omitted model IDs, unknown-runtime refusal, reserved phase 0, descriptor validator pin and artifact-layout refusal. Fixtures retained under '+os.tmpdir());
