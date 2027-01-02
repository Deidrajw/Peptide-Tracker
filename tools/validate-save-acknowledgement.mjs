import fs from "node:fs";
const source=fs.readFileSync("assets/js/05-nexus.js","utf8");
const root=fs.readFileSync("assets/js/01-nexus.js","utf8");
const start=source.indexOf('m.querySelector("#save").onclick = async () => {',source.indexOf("const preparedBatches"));
const end=source.indexOf("\n// Prepare Doses",start);
if(start<0||end<0)throw Error("Dose modal boundary missing");
const handler=source.slice(start,end);
const refs=[...handler.matchAll(/if\(!await nexusCommitCurrentState\(\)\)\{showErrorBanner\("Dose could not be saved/g)];
if(refs.length!==3)throw Error("Expected 3 guarded exclusive-CAS Log Dose paths, found "+refs.length);
function scoped(a,b){const i=root.indexOf(a),j=root.indexOf(b,i+1);if(i<0||j<i)throw Error("Writer boundary missing "+a);return root.slice(i,j);}
function ordered(source,parts){let i=-1;for(const part of parts){i=source.indexOf(part,i+1);if(i<0)return false;}return true;}
const untracked=scoped("async function nexusCommitUntrackedDose(","/* Physical product classification");
const backed=scoped("async function nexusCommitBackedPhysicalDose(","/* Multi-source backed-dose Undo");
if(!handler.includes("if(!await nexusCommitUntrackedDose(name,dose,editingUntracked,quickIntent)){")||!untracked.includes("nexusPlanQuickAwareDose(prior,name,builtin,dose,editing,intent")||!untracked.includes("{next:apply(prior)}")||!ordered(untracked,["const expected=intent!==null?writer.expected():null;","await writer.transaction(intent!==null?JSON.parse(expected):state,plan)","state=result.next;","_nexusLastSavedSnapshot=writer.expected();","return true;"]))throw Error("Exclusive untracked Log Dose acknowledgement missing");
if(!handler.includes("await nexusCommitBackedPhysicalDose(")||!backed.includes("nexusPlanQuickAwareDose(prior,name,builtin,dose,false,intent")||!backed.includes("nexusPlanBackedPhysicalDose(prior,entry)")||!ordered(backed,["const expected=writer.expected();","const durable=JSON.parse(expected);","await writer.transaction(durable,plan)","state=result.next;","_nexusLastSavedSnapshot=writer.expected();","return result;"]))throw Error("Exclusive backed physical dose acknowledgement missing");
if(!root.includes("async function nexusCommitCurrentState()")||!root.includes("await writer.transaction(before,prior=>nexusPlanOrdinaryTransition(prior,proposed))"))throw Error("Exclusive CAS readback acknowledgement missing");
if(!root.includes("async function nexusCommitCurrentState(){\n if(_demoActive)return nexusDemoQuickOrdinaryCommit();")||!root.includes("nexusDemoQuickVerifyCurrent();")||!root.includes("state=JSON.parse(_nexusDemoQuickCheckpoint)")||!root.includes("// DEMO remains strictly in memory; no live localStorage writes or locks."))throw Error("DEMO save acknowledgement or isolated memory boundary missing");
if(!source.includes('if(!await nexusCommitCurrentState()){showErrorBanner("Combo doses were not saved.'))throw Error("Combo save acknowledgement missing");
if(!source.includes('if(!await nexusCommitCurrentState()){showErrorBanner("Quick dose could not be saved.'))throw Error("Quick save acknowledgement missing");
for(const flag of ["NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED = true","NEXUS_PREPARATION_TRANSFER_CONTROLS_ENABLED = false"]){
 if(!fs.readFileSync("assets/js/04-nexus.js","utf8").includes(flag))throw Error("Safety release flag removed: "+flag);
}
console.log("PASS: 3 exclusive-CAS + 2 specialized Log Dose branches, combo and quick logging require verified persistence before success; prepared stock remains gated");

