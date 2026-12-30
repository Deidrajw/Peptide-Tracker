/**
 * Release-notes completeness gate. No network, user data or production writes.
 *
 * --candidate: draft PR mode — validates notes and reports missing release preparation,
 *              but does not fail an intentionally unpublished design branch.
 * --production: strict mode — blocks changed user-facing application source if
 *               release/release.json has no meaningfully updated notes.
 * --self-test: deterministic simulated change-set tests.
 */
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

const manifestPath='release/release.json';
const changedSource=path=>path==='index.html' ||
  /^assets\/(?:js\/[^/]+\.js$|css\/.*\.css|icons\/)/.test(path);
const noteFingerprint=m=>JSON.stringify({
  version:m.version,headline:m.headline,changes:m.changes,dataImpact:m.dataImpact,
  limitations:m.limitations,privacyChanged:m.privacyChanged,permissionsChanged:m.permissionsChanged
});
// Publication evidence may refine limitations, but the feature notes must not change.
const publicationFingerprint=m=>JSON.stringify({
  version:m.version,headline:m.headline,changes:m.changes,dataImpact:m.dataImpact,
  privacyChanged:m.privacyChanged,permissionsChanged:m.permissionsChanged
});
// Do not trust the filename alone: require exactly one generated block and
// byte-for-byte equality outside it. The source validator checks generated content.
function outsideGeneratedReleaseMeta(source){
  const start='// BEGIN GENERATED RELEASE META';
  const end='// END GENERATED RELEASE META';
  const a=source.indexOf(start),b=source.indexOf(end);
  if(a<0||b<a||source.indexOf(start,a+start.length)!==-1||source.indexOf(end,b+end.length)!==-1)return null;
  const block=source.slice(a,b+end.length);
  if(!/^\/\/ BEGIN GENERATED RELEASE META\nconst NEXUS_RELEASE=\{[^\n]*\};\n\/\/ END GENERATED RELEASE META$/.test(block))return null;
  return source.slice(0,a)+source.slice(b+end.length);
}
function generatedOnly(before,after){
  const a=outsideGeneratedReleaseMeta(before),b=outsideGeneratedReleaseMeta(after);
  return a!==null && b!==null && a===b;
}
const validText=s=>typeof s==='string' && s.trim().length>=10;
function validate(manifest,previous,changed,strict,publicationProof=false){
  const issues=[],warnings=[];
  if(!/^v\d+\.\d+\.\d+(?:-[a-z][a-z0-9.-]*)?$/.test(manifest.version||''))issues.push('Invalid semantic release version');
  if(!validText(manifest.headline) || !Array.isArray(manifest.changes) || manifest.changes.length===0 ||
     !validText(manifest.dataImpact))issues.push('Release headline, changes and data impact are required');
  for(const [i,c] of (manifest.changes||[]).entries()){
    if(!validText(c.title)||!validText(c.detail)||!c.screen||!c.kind)
      issues.push('Release change '+(i+1)+' needs title, detail, screen and kind');
  }
  const seen=new Set();
  for(const c of manifest.changes||[]){
    if(!c.key || seen.has(c.key))issues.push('Release change keys must be unique/nonempty');
    seen.add(c.key);
  }
  if(manifest.publication?.status==='published' &&
     (!manifest.publication.commit||!manifest.publication.publishedAt))
    issues.push('Published status requires verified commit and date');
  const appChanges=changed.filter(changedSource);
  if(appChanges.length && previous){
    const sameNotes=noteFingerprint(manifest)===noteFingerprint(previous);
    const sameVersion=manifest.version===previous.version;
    // A verified publication updates only generated in-app release metadata.
    // It is not a second feature release, but all other app-source changes
    // must still advance the canonical version and release notes.
    const verifiedPublicationFinalization=publicationProof && sameVersion &&
      publicationFingerprint(manifest)===publicationFingerprint(previous) &&
      appChanges.length===1 && appChanges[0]==='assets/js/02-nexus.js' &&
      ['pending','unverified'].includes(previous.publication?.status) &&
      manifest.publication?.status==='published' &&
      typeof manifest.publication?.commit==='string' &&
      /^[a-f0-9]{40}$/.test(manifest.publication.commit) &&
      Number.isFinite(Date.parse(manifest.publication?.publishedAt||'')) &&
      manifest.source?.mergedAppCommit===manifest.publication.commit &&
      manifest.source?.pullRequest===previous.source?.pullRequest &&
      manifest.source?.baselineMainCommit===previous.source?.baselineMainCommit;
    if((sameNotes || sameVersion) && !verifiedPublicationFinalization){
      const message='App source changed ('+appChanges.length+' files), but '+
        (sameNotes?'release notes are unchanged':'release version was not advanced')+
        '. Update canonical version, headline, changes and data impact before release.';
      (strict?issues:warnings).push(message);
    }
  }
  return {issues,warnings,appChanges};
}
function git(...args){return execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();}
function refBase(){
  const supplied=process.env.NEXUS_RELEASE_BASE;
  if(supplied)return supplied;
  const branch=process.env.GITHUB_REF_NAME||'';
  if(branch==='main')return 'HEAD^';
  try{return git('merge-base','HEAD','origin/main');}catch{return 'HEAD^';}
}
function run(){
  const mode=process.argv.includes('--production')?'production':'candidate';
  const strict=mode==='production';
  const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
  let previous=null,changed=[],publicationProof=false;
  try{
    const base=refBase();
    changed=git('diff','--name-only',base,'HEAD').split('\n').filter(Boolean);
    previous=JSON.parse(git('show',base+':'+manifestPath));
    if(manifest.publication?.status==='published' && ['pending','unverified'].includes(previous.publication?.status)){
      const commit=manifest.publication.commit;
      if(typeof commit==='string' && /^[a-f0-9]{40}$/.test(commit)){
        // Confirm the claimed published application commit is the previous source or its ancestor.
        try {
          git('merge-base','--is-ancestor',commit,base);
          const before=execFileSync('git',['show',base+':assets/js/02-nexus.js'],{encoding:'utf8'});
          const after=fs.readFileSync('assets/js/02-nexus.js','utf8');
          publicationProof=generatedOnly(before,after);
        } catch { publicationProof=false; }
      }
    }
  }catch(error){
    // Fail closed in production: a missing Git base cannot certify completeness.
    if(strict)throw Error('Cannot compare release against previous source: '+error.message);
    console.warn('RELEASE READINESS UNVERIFIED: Git comparison unavailable in candidate mode');
  }
  const result=validate(manifest,previous,changed,strict,publicationProof);
  for(const msg of result.warnings)console.warn('RELEASE PREPARATION REQUIRED: '+msg);
  for(const msg of result.issues)console.error('RELEASE READINESS FAIL: '+msg);
  if(result.issues.length)process.exitCode=1;
  else console.log('Release readiness '+mode.toUpperCase()+' validation PASS'+
    (result.warnings.length?' (publication preparation remains incomplete)':''));
}
function test(){
  const m={version:'v2.0.0',headline:'A new interface improvement',changes:[
    {key:'a',title:'Improved daily tracking',detail:'The revised layout is now easier to use',screen:'Today',kind:'improvement'}],
    dataImpact:'No existing user records are changed.',source:{pullRequest:181,baselineMainCommit:'b'.repeat(40),mergedAppCommit:'a'.repeat(40)},publication:{status:'unverified'}};
  const prev={...m,version:'v1.9.0',headline:'An earlier experience update'};
  const checks=[
    [validate(m,prev,['assets/js/12-nexus.js'],true).issues.length===0,'valid release change'],
    [validate(prev,prev,['assets/js/12-nexus.js'],true).issues.length>0,'stale notes blocked'],
    [validate(prev,prev,['assets/js/nexus-compound-presentation.js'],true).issues.length>0,'new named module with stale notes blocked'],
    [validate(prev,prev,['assets/js/nexus-write-coordinator.js'],true).issues.length>0,'existing named module with stale notes blocked'],
    [validate(m,prev,['assets/js/nexus-compound-presentation.js'],true).issues.length===0,'versioned named module accepted'],
    [validate(prev,prev,['assets/js/nexus-compound-presentation.js'],false).warnings.length>0,'named module draft warning'],
    [validate(prev,prev,['assets/css/nexus.css'],false).warnings.length>0,'draft warning'],
    [validate(prev,prev,['docs/continuity/PROJECT_STATE.md'],true).issues.length===0,'docs-only accepted'],
    [validate({...m,changes:[{key:'a',title:'Short'}]},prev,['index.html'],true).issues.length>0,'incomplete item blocked'],
    [validate({...m,publication:{status:'published'}},prev,[],true).issues.length>0,'false published status blocked'],
    [validate({...m,publication:{status:'published',publishedAt:'2026-11-13T04:21:56Z',commit:'a'.repeat(40)}},
      {...m,publication:{status:'unverified'}},['assets/js/02-nexus.js'],true,true).issues.length===0,
      'verified publication-only JS02 generated metadata allowed'],
    [validate({...m,publication:{status:'published',publishedAt:'2026-11-13T04:21:56Z',commit:'a'.repeat(40)}},
      {...m,publication:{status:'unverified'}},['assets/js/04-nexus.js'],true,true).issues.length>0,
      'publication change cannot disguise application changes']
    , [validate({...m,limitations:['Verified hosted source parity.'],publication:{status:'published',publishedAt:'2026-12-23T21:10:10Z',commit:'a'.repeat(40)}},{...m,limitations:['Pending parity.'],publication:{status:'pending'}},['assets/js/02-nexus.js'],true,true).issues.length===0,'pending publication evidence finalization allowed']
    , [validate({...m,publication:{status:'published',publishedAt:'2026-12-23T21:10:10Z',commit:'a'.repeat(40)}},{...m,publication:{status:'pending'}},['assets/js/02-nexus.js'],true,false).issues.length>0,'filename alone insufficient']
    , [validate({...m,headline:'Different feature headline',publication:{status:'published',publishedAt:'2026-12-23T21:10:10Z',commit:'a'.repeat(40)}},{...m,publication:{status:'pending'}},['assets/js/02-nexus.js'],true,true).issues.length>0,'changed feature notes blocked']
    , [generatedOnly('const x=1;\n// BEGIN GENERATED RELEASE META\nconst NEXUS_RELEASE={"a":1};\n// END GENERATED RELEASE META\n','const x=1;\n// BEGIN GENERATED RELEASE META\nconst NEXUS_RELEASE={"a":2};\n// END GENERATED RELEASE META\n'),'generated block only accepted']
    , [!generatedOnly('const x=1;\n// BEGIN GENERATED RELEASE META\nconst NEXUS_RELEASE={"a":1};\n// END GENERATED RELEASE META\n','const x=2;\n// BEGIN GENERATED RELEASE META\nconst NEXUS_RELEASE={"a":2};\n// END GENERATED RELEASE META\n'),'runtime mutation blocked']
    , [!generatedOnly('const x=1;','const x=1;'),'missing metadata block blocked']
  ];
  for(const [passed,label] of checks)if(!passed)throw Error('FAIL '+label);
  console.log('Release readiness tests PASS '+checks.length+'/'+checks.length);
}
if(process.argv.includes('--self-test'))test();else run();
