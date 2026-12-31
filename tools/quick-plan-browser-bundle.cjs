'use strict';
// Generate the exact tested domain/persistence code into JS11, without a second runtime file.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const begin='// BEGIN GENERATED QUICK PLANS DOMAIN';
const end='// END GENERATED QUICK PLANS DOMAIN';
function convert(src){return src.replace(/^'use strict';\n/,'').replace('module.exports = Object.freeze','return Object.freeze').replace('module.exports=Object.freeze','return Object.freeze');}
const model=convert(read('tools/quick-plan-model.cjs'));
const persist=convert(read('tools/quick-plan-persistence.cjs')).replace("const model=require('./quick-plan-model.cjs');",'');
const activation=convert(read('tools/quick-plan-activation.cjs')).replace("const model=require('./quick-plan-model.cjs');",'').replace("const persistence=require('./quick-plan-persistence.cjs');",'');
const tracking=convert(read('tools/quick-plan-tracking.cjs')).replace("const model=require('./quick-plan-model.cjs');",'').replace("const {projectOwners}=require('./quick-plan-persistence.cjs');","const {projectOwners}=persistence;").replace("const {assertQuickOwnership,assertOrdinaryTransition}=require('./quick-plan-activation.cjs');","const {assertQuickOwnership,assertOrdinaryTransition}=activation;");
const block=begin+'\nconst NexusQuickPlans = (()=>{\n"use strict";\nconst model=(()=>{\n'+model+'\n})();\nconst persistence=(()=>{\n'+persist+'\n})();\nconst activation=(()=>{\n'+activation+'\n})();\nconst tracking=(()=>{\n'+tracking+'\n})();\nreturn Object.freeze({model,persistence,tracking,planActivation:activation.planActivation,planLifecycle:activation.planLifecycle,assertOrdinaryTransition:activation.assertOrdinaryTransition});\n})();\n'+end;
const p='assets/js/11-nexus.js',src=read(p);
const a=src.indexOf(begin),b=src.indexOf(end);
if(process.argv.includes('--check')){if(a<0||b<a||src.slice(a,b+end.length)!==block)throw Error('Quick Plans browser bundle out of sync');}
else{const next=a<0?src.replace('function renderBody() {',block+'\n\nfunction renderBody() {'):src.slice(0,a)+block+src.slice(b+end.length);fs.writeFileSync(path.join(root,p),next);}
console.log('Quick Plans browser bundle verified against canonical modules');
