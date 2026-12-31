const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const src=fs.readFileSync('assets/js/11-nexus.js','utf8');
const start=src.indexOf('function nexusProtocolSetupIssue('),end=src.indexOf('function protocolBuilderModal(',start);
assert(start>=0&&end>start);
const context=vm.createContext({PROTO_GOALS:[{id:'custom'}],PROTO_TEMPLATES:{custom:[{id:'custom'}]},ROUTES:['SubQ','Oral'],nexusCalendarDaysBetween:(a,b)=>(Date.parse(b)-Date.parse(a))/86400000,addDays:(a,d)=>new Date(Date.parse(a)+d*86400000).toISOString().slice(0,10)});
vm.runInContext(src.slice(start,end),context);
const issue=context.nexusProtocolSetupIssue,ready=context.nexusProtocolReadyForStart;
const good=()=>({goalId:'custom',_templateId:'custom',name:'Fictional QA',startDate:'2027-01-01',schedule:{type:'Weekly',days:[1],dosesPerDay:1,times:['08:00']},compounds:[{name:'Fictional A',route:'Oral',phases:[{type:'dose',durationWeeks:4,dose:'1'}]}]});
const cases=[
 ['valid complete setup','Review',()=>{},false],
 ['blank goal','Goal',p=>p.goalId='',true],
 ['blank template','Template',p=>delete p._templateId,true],
 ['wrong goal template','Template',p=>p._templateId='other',true],
 ['empty stack','Stack',p=>p.compounds=[],true],
 ['missing route','Stack',p=>delete p.compounds[0].route,true],
 ['empty start','Schedule',p=>p.startDate='',true],
 ['invalid calendar day','Schedule',p=>p.startDate='2027-02-30',true],
 ['empty days','Schedule',p=>p.schedule.days=[],true],
 ['missing second time','Schedule',p=>p.schedule.dosesPerDay=2,true],
 ['invalid time','Schedule',p=>p.schedule.times=['25:00'],true],
 ['blank amount','Duration & changes',p=>p.compounds[0].phases[0].dose='',true],
 ['zero amount','Duration & changes',p=>p.compounds[0].phases[0].dose=0,true],
 ['negative amount','Duration & changes',p=>p.compounds[0].phases[0].dose=-1,true],
 ['infinite amount','Duration & changes',p=>p.compounds[0].phases[0].dose='Infinity',true],
 ['positive fractional amount','Duration & changes',p=>p.compounds[0].phases[0].dose='0.5',false],
 ['invalid duration','Duration & changes',p=>p.compounds[0].phases[0].durationWeeks=0,true],
 ['empty phases','Duration & changes',p=>p.compounds[0].phases=[],true],
 ['rest needs no amount','Duration & changes',p=>p.compounds[0].phases.push({type:'rest',durationWeeks:1,dose:''}),false],
 ['hidden invalid second phase','Duration & changes',p=>p.compounds[0].phases.push({type:'dose',durationWeeks:1,dose:''}),true],
 ['exact end before start','Duration & changes',p=>p.compounds[0].phases[0].endOnDate='2026-12-31',true],
 ['exact end inclusive','Duration & changes',p=>p.compounds[0].phases[0].endOnDate='2027-01-01',false],
 ['invalid phase schedule','Duration & changes',p=>p.compounds[0].phases[0].schedule={...p.schedule,days:[]},true],
 ['invalid independent schedule','Schedule',p=>{p._sameSchedule=false;p.compounds.push({...p.compounds[0],name:'Fictional B',schedule:{...p.schedule,days:[]}})},true],
 ['blank name','Review',p=>p.name='  ',true]
];
for(const [label,stage,change,invalid] of cases)test(label,()=>{const p=good();change(p);const before=JSON.stringify(p);assert.equal(Boolean(issue(p,stage)),invalid);assert.equal(JSON.stringify(p),before,'validation must not mutate original');});
test('Start Now requires all structurally valid fields',()=>{assert.equal(ready(good()),true);for(const [label,stage,change,invalid] of cases)if(invalid&&!['Goal','Template'].includes(stage)){const p=good();change(p);assert.equal(ready(p),false,label);}});
