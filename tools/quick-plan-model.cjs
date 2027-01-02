'use strict';
// Pure candidate domain model. Not loaded by the application. No I/O, state mutation,
// default dose, time, catch-up, reminder, inventory operation or schedule conversion.
const TYPES = new Set(['fixed','flexible','as_needed']);
const STATUSES = new Set(['draft','planned','active','paused','ended','archived']);
const RESERVED = new Set(['planned','active','paused']);
const DAY = 86400000;
const text = v => typeof v === 'string' && v.trim().length > 0 && v === v.trim();
function dayNumber(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Exact local calendar day required');
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value) throw Error('Invalid calendar day');
  return date.getTime()/DAY;
}
const dayKey = n => new Date(n*DAY).toISOString().slice(0,10);
const weekday = n => new Date(n*DAY).getUTCDay();
function validate(plan) {
  if (!plan || !text(plan.id) || !text(plan.compoundKey) || !STATUSES.has(plan.status) || !TYPES.has(plan.type))
    throw Error('Explicit plan identity, compound, status and schedule type required');
  const first=dayNumber(plan.startDate), last=plan.endDate==null?Infinity:dayNumber(plan.endDate);
  if(last<first) throw Error('End date must not precede start date');
  if(plan.type==='fixed'){
    if(!Array.isArray(plan.weekdays)||!plan.weekdays.length||
       plan.weekdays.some(n=>!Number.isInteger(n)||n<0||n>6)||
       new Set(plan.weekdays).size!==plan.weekdays.length||plan.weeklyTarget!=null)
      throw Error('Choose distinct calendar weekdays only');
  }else if(plan.type==='flexible'){
    if(!Number.isSafeInteger(plan.weeklyTarget)||plan.weeklyTarget<1||plan.weekdays!=null)
      throw Error('Choose a positive weekly tracking target; no fixed days');
  }else if(plan.weekdays!=null||plan.weeklyTarget!=null) throw Error('As needed has no scheduled days or weekly target');
  return {first,last};
}
function onCalendar(plan,date) {
  const {first,last}=validate(plan), n=dayNumber(date);
  // A calendar match is only a prospectively visible plan day; no assumed dose/time,
  // due, missed, overdue or make-up event is generated. Pause history belongs to later integration.
  return plan.status==='active' && plan.type==='fixed' && n>=first && n<=last && plan.weekdays.includes(weekday(n));
}
function windowFor(plan,asOf) {
  const {first,last}=validate(plan), now=dayNumber(asOf);
  // Sunday–Saturday matches Nexus Protocol calendar startOfWeek. UTC day arithmetic
  // operates on already-resolved local dates, never timestamps, so DST is irrelevant.
  const weekFirst=now-weekday(now), weekLast=weekFirst+6;
  const lower=Math.max(first,weekFirst), upper=Math.min(last,weekLast,now);
  return {weekStart:dayKey(weekFirst),weekEnd:dayKey(weekLast),
    from:lower<=upper?dayKey(lower):null,through:lower<=upper?dayKey(upper):null};
}
function progress(plan,asOf,records) {
  validate(plan);
  const window=windowFor(plan,asOf);
  if(!Array.isArray(records)) throw Error('Canonical recorded-log projection required');
  // Adapter must use stable original log IDs (not allocations, vial actions, synthetic
  // events or inferred compound matches). Same ID repeated identically counts once;
  // contradictory duplicates fail closed, even when one refers to another plan.
  const ids=new Map();
  for(const r of records){
    if(!r||!text(r.id)) throw Error('Stable original log ID required');
    const projection=JSON.stringify([r.planId??null,r.compoundKey??null,r.date??null,r.state??null]);
    if(ids.has(r.id)&&ids.get(r.id).projection!==projection) throw Error('Conflicting duplicate log identity');
    ids.set(r.id,{projection,r});
  }
  let count=0;
  for(const {r} of ids.values()){
    if(r.planId!==plan.id)continue;
    if(r.compoundKey!==plan.compoundKey) throw Error('Explicit plan attribution compound mismatch');
    if(!['recorded','reversed'].includes(r.state)) throw Error('Unknown explicitly attributed log state');
    dayNumber(r.date);
    if(r.state==='recorded'&&window.from&&r.date>=window.from&&r.date<=window.through)count++;
  }
  return {type:plan.type,window,count,target:plan.type==='flexible'?plan.weeklyTarget:null};
}
// Only evaluate a fully enumerated ownership projection: active/planned/paused full
// protocols, quick plans, and standalone legacy schedules. Unknown or missing data
// blocks activation instead of assuming there is no current schedule. Draft/ended/
// archived records do not reserve an owner. A paused owner remains reserved.
function assertSingleOwner(plan,owners) {
  validate(plan);
  if(!Array.isArray(owners))throw Error('Complete ownership projection required');
  const ids=new Set();
  for(const owner of owners){
    if(!owner||!text(owner.id)||!text(owner.compoundKey)||!STATUSES.has(owner.status)||
       !['quick','full','legacy'].includes(owner.kind)) throw Error('Unknown schedule ownership');
    const key=JSON.stringify([owner.kind,owner.id,owner.compoundKey]);
    if(ids.has(key))throw Error('Duplicate ownership identity');
    ids.add(key);
    if(RESERVED.has(plan.status)&&RESERVED.has(owner.status)&&owner.compoundKey===plan.compoundKey&&
       !(owner.kind==='quick'&&owner.id===plan.id))throw Error('Compound already has a reserved schedule owner');
  }
  return true;
}
module.exports = Object.freeze({validate,onCalendar,windowFor,progress,assertSingleOwner});
