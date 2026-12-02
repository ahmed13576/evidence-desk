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
// Every CLI call below runs with an EMPTY HOME, so a personal ~/.kiro on the host (Windows owner machine) cannot hide a defect.
const cleanHome=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-clean-home-'));
assert.equal(fs.existsSync(path.join(cleanHome,'.kiro')),false,'clean HOME must have no .kiro');
function cliClean(args,extraEnv,cwd){
 const e={PATH:process.env.PATH,HOME:cleanHome,USERPROFILE:cleanHome,...(process.platform==='win32'?{SystemRoot:process.env.SystemRoot,ComSpec:process.env.ComSpec}:{}),...extraEnv};
 const r=spawnSync(process.execPath,[path.join(root,'gsd-core/bin/gsd-tools.cjs'),...args],{cwd:cwd||fixture,env:e,encoding:'utf8'});
 return {status:r.status,stderr:r.stderr,out:r.status===0?JSON.parse(r.stdout):null,raw:r.stdout};
}
// Without a global ~/.kiro/agents or a project gsd-file-manifest.json, GSD does not look in the project's .kiro/agents.
// Point it at the fixture copy so the check covers project agents on any host (cloud Linux has no global Kiro home).
const projectAgents=path.join(fixture,'.kiro','agents');
function cli(args){const r=cliClean(args,{GSD_AGENTS_DIR:projectAgents});assert.equal(r.status,0,r.stderr);assert.doesNotMatch(r.stderr,/unknown value|not registered/i);return r.out;}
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
assert.equal(cfg.parallelization,false,'config.json parallelization must be false: the descriptor declares orchestrator-worktree isolation with capacity 1, which has not been exercised');
assert.equal(cli(['init','execute-phase','1']).parallelization,false);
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
const noOverride=cliClean(['init','plan-phase','1'],{});
assert.equal(noOverride.status,0,noOverride.stderr);
assert.equal(noOverride.out.agent_runtime,'kiro');
// Documented limit: without GSD_AGENTS_DIR or a project manifest, GSD looks only in ~/.kiro/agents, so every agent reads as missing.
assert.equal(noOverride.out.agents_installed,false);
assert.equal(noOverride.out.missing_agents.length,35);
const withAgents=cliClean(['init','plan-phase','1'],{GSD_AGENTS_DIR:projectAgents});
assert.deepEqual(withAgents.out.missing_agents,[]);
for(const key of ['researcher_model','planner_model','checker_model'])assert.equal(withAgents.out[key],'');
// 2) Config mutations, each in its own fixture copy. Expected values were observed, not assumed.
function mutated(configText){
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-kiro-mut-'));
 fs.cpSync(path.join(fixture,'.planning'),path.join(d,'.planning'),{recursive:true});
 const c=path.join(d,'.planning','config.json');
 if(configText===null)fs.rmSync(c);else fs.writeFileSync(c,configText);
 const r=cliClean(['init','plan-phase','1'],{GSD_AGENTS_DIR:projectAgents},d);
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
//    This holds on every init path (plan-phase, execute-phase, verify-work). The refusal is a guard for the default path only.
//    A project `.kiro/gsd-file-manifest.json` (`{"version":"1","files":{}}`) resolves project agents AND keeps the refusal (reviewer X05); see docs/GSD-CLOUD-COMPATIBILITY.md. It is not committed pending an owner decision.
const unknown=cliClean(['init','plan-phase','1'],{GSD_RUNTIME:'evidence-unknown-runtime'});
assert.notEqual(unknown.status,0);assert.match(unknown.stderr,/not registered/);assert.equal(unknown.raw,'','no JSON may be emitted for an unknown runtime');
const unknownConfig=mutated('{"runtime":"evidence-unknown-runtime","resolve_model_ids":"omit","model_profile":"inherit"}');
assert.equal(unknownConfig[0],'evidence-unknown-runtime','pin: with GSD_AGENTS_DIR set, an unknown config runtime is NOT refused');
// 3b) The same bypass on every init path, and the manifest route that keeps the guard (tested here in a fixture copy only).
for(const sub of ['plan-phase','execute-phase','verify-work']){
 const bypass=cliClean(['init',sub,'1'],{GSD_RUNTIME:'evidence-unknown-runtime',GSD_AGENTS_DIR:projectAgents});
 assert.equal(bypass.status,0,sub+': pin, GSD_AGENTS_DIR disables the refusal on this path');
}
const withManifest=fs.mkdtempSync(path.join(os.tmpdir(),'evidence-kiro-manifest-'));
fs.cpSync(path.join(fixture,'.planning'),path.join(withManifest,'.planning'),{recursive:true});
fs.cpSync(projectAgents,path.join(withManifest,'.kiro','agents'),{recursive:true});
fs.writeFileSync(path.join(withManifest,'.kiro','gsd-file-manifest.json'),'{"version":"1","files":{}}');
for(const sub of ['plan-phase','execute-phase','verify-work']){
 const ok=cliClean(['init',sub,'1'],{},withManifest);
 assert.equal(ok.status,0,sub+': '+ok.stderr);assert.equal(ok.out.agents_installed,true);assert.deepEqual(ok.out.missing_agents,[]);
 const refused=cliClean(['init',sub,'1'],{GSD_RUNTIME:'evidence-unknown-runtime'},withManifest);
 assert.notEqual(refused.status,0,sub+': the manifest route must keep the unknown-runtime refusal');assert.match(refused.stderr,/not registered/);
}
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
// stage() takes a resolved install profile, not a path. Staging reads the repo's gsd-core sources and writes to a temp dir the engine chooses.
for(const k of layout.kinds)assert.throws(()=>k.stage({skills:'*',agents:'*'}),/Unknown converter/,k.kind+' staging must refuse with the converter error, not emit wrong artifacts');
console.log('PASS: Kiro identity, paths, slash syntax, phases 1-7, project agents (clean HOME), config mutations, omitted model IDs, unknown-runtime refusal, reserved phase 0, descriptor validator pin and artifact-layout refusal. Temp fixtures (created by this test only, never deleted by it) are under '+os.tmpdir());
