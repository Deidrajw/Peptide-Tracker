// Phase 4 characterization of an existing presentation-only function.
// No app boot, browser state, or production storage is needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = process.env.NEXUS_CHARACTERIZATION_ROOT || path.resolve(__dirname, '..');
const jsDir = path.join(root, 'assets/js');
const owner = '08-nexus.js';
const source = fs.readFileSync(path.join(jsDir, owner), 'utf8');
const moduleOwner = 'nexus-compound-presentation.js';
const helper = fs.readFileSync(path.join(jsDir, moduleOwner), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="assets\/js\/([^"]+)"><\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 19, 'Exactly 19 ordered app scripts');
assert.equal(scripts.filter(x => x === moduleOwner).length, 1, 'Module loaded once');
assert.equal(scripts.indexOf(moduleOwner) + 1, scripts.indexOf('07-nexus.js'), 'Load module immediately before first consumer');

// Execute the actual isolated function with no application dependencies.
// Explicitly deny browser/state access even if a later refactor introduces it.
const context = Object.create(null);
for (const name of ['window', 'document', 'localStorage', 'sessionStorage', 'indexedDB', 'fetch', 'state', 'navigator']) {
  Object.defineProperty(context, name, {
    get() { throw new Error('Unexpected dependency: ' + name); }
  });
}
const initialGlobals = Object.getOwnPropertyNames(context).sort();
vm.createContext(context);
vm.runInContext(helper, context, { filename: owner, timeout: 1000 });
const render = kind => {
  // Temporarily supply the argument as data rather than interpolating it into code.
  context.kind = kind;
  try { return vm.runInContext('nxCompoundMenuIcon(kind)', context, { timeout: 1000 }); }
  finally { delete context.kind; }
};

const prefix = '<svg class="nx-compound-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const suffix = '</svg>';
// Independently pinned baseline strings, not derived from the code under test.
const shapes = {
  history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--surface-2)"/><circle cx="15" cy="12" r="2" fill="var(--surface-2)"/><circle cx="10" cy="18" r="2" fill="var(--surface-2)"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c2 0 3-1 3-2.5 0-1-.7-1.5-.7-2.5 0-1.2 1-1.5 2.2-1.5H18A3 3 0 0 0 21 11a9 9 0 0 0-9-8Z"/><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  remove: '<path d="M5 12h14M12 5v14" transform="rotate(45 12 12)"/>'
};
for (const [kind, shape] of Object.entries(shapes)) {
  assert.equal(render(kind), prefix + shape + suffix, kind + ' exact SVG contract');
  assert.equal(render(kind), prefix + shape + suffix, kind + ' deterministic repeat');
}
for (const kind of ['', 'unknown', 'CALENDAR', undefined, null, '<img src=x onerror=alert(1)>']) {
  assert.equal(render(kind), prefix + suffix, 'Ordinary unsupported key must not emit input');
}
assert.deepEqual(Object.getOwnPropertyNames(context).sort(), [...initialGlobals, 'nxCompoundMenuIcon', 'nxTodayDisclosureInner'].sort(), 'No leaked globals');

// Verify the five existing static call sites and their action hooks. Keep
// presentation and action ownership separate: this is not a click test.
const sites = [
  ['calendar', 'ics-export', 'Add to Calendar'],
  ['settings', 'tunetoggle', 'Schedule Settings'],
  ['palette', 'nx-compound-colour-label', 'Colour'],
  ['pause', 'pausepep', 'Pause protocol'],
  ['remove', 'archivepep nx-menu-remove', 'Remove from Today']
];
for (const [kind, hook, label] of sites) {
  const call = 'nxCompoundMenuIcon("' + kind + '")';
  const lines = source.split('\n').filter(line => line.includes(call));
  assert.equal(lines.length, 1, 'Expected one ' + kind + ' menu call site');
  assert.ok(lines[0].includes('class="' + hook + '"'), 'Preserve ' + kind + ' action hook');
  assert.ok(lines[0].includes(label), 'Preserve ' + kind + ' visible label');
  if (kind !== 'palette') {
    assert.ok(lines[0].includes('min-height:44px'), 'Preserve ' + kind + ' tap target');
    assert.ok(lines[0].includes('data-name='), 'Preserve ' + kind + ' target');
  }
}
// Audit all JS files: no unexpected definitions, references or dynamic calls.
// A newly added legitimate consumer must be reviewed, not silently ignored.
const references = [];
for (const file of fs.readdirSync(jsDir).filter(name => name.endsWith('.js')).sort()) {
  const content = fs.readFileSync(path.join(jsDir, file), 'utf8');
  for (const line of content.split('\n')) {
    const count = (line.match(/\bnxCompoundMenuIcon\b/g) || []).length;
    for (let i = 0; i < count; i++) references.push({ file, line });
  }
}
assert.equal(references.length, 6, 'One definition + five static references; review call graph if changed');
assert.ok(references.filter(item => item.file === owner).length === 5 && references.filter(item => item.file === moduleOwner).length === 1, 'Unexpected cross-module consumer');
assert.ok(references.find(item => item.file === moduleOwner).line.includes('function nxCompoundMenuIcon(kind)'));
console.log('PASS: 6 exact SVGs, 6 repeat calls, 6 unsupported inputs, isolated globals, 5 static action hooks and complete JS call-site inventory');

// Phase 4B: independently pinned exact collapsed and expanded markup.
// Same VM denies DOM, state, network and storage access. The function is read-only.
const disclosure = expanded => {
  context.expanded = expanded;
  try { return vm.runInContext('nxTodayDisclosureInner(expanded)', context, { timeout: 1000 }); }
  finally { delete context.expanded; }
};
const collapsed = '<span class="nx-today-disclosure-text">View details</span><svg class="nx-today-disclosure-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const expanded = '<span class="nx-today-disclosure-text">Hide details</span><svg class="nx-today-disclosure-icon nx-today-disclosure-icon-up" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
for (const [input,expected] of [[false,collapsed],[true,expanded],[undefined,collapsed],[0,collapsed],['',collapsed],[1,expanded],['<img src=x>',expanded]]) {
  assert.equal(disclosure(input),expected);
  assert.equal(disclosure(input),expected);
}
const disclosureRefs=[];
for(const file of fs.readdirSync(jsDir).filter(n=>n.endsWith('.js')).sort()){
  for(const line of fs.readFileSync(path.join(jsDir,file),'utf8').split('\n')){
    for(const _ of line.matchAll(/\bnxTodayDisclosureInner\b/g)) disclosureRefs.push({file,line});
  }
}
assert.equal(disclosureRefs.length,5,'One definition plus four static disclosure references');
assert.equal(disclosureRefs.filter(x=>x.file===moduleOwner&&x.line.includes('function nxTodayDisclosureInner(expanded)')).length,1);
assert.equal(disclosureRefs.filter(x=>x.file==='07-nexus.js'&&x.line.includes('nxTodayDisclosureInner(false)')&&x.line.includes('nx-compact-disclosure')).length,1);
assert.equal(disclosureRefs.filter(x=>x.file==='07-nexus.js'&&x.line.includes('nxTodayDisclosureInner(!!quick&&isExpanded)')&&x.line.includes('nx-compact-disclosure')).length,1);
assert.equal(disclosureRefs.filter(x=>x.file===owner&&x.line.includes('nxTodayDisclosureInner(true)')&&x.line.includes('compound-collapse-btn')&&x.line.includes('min-height:44px')).length,2);
assert.deepEqual(Object.getOwnPropertyNames(context).sort(), [...initialGlobals,'nxCompoundMenuIcon','nxTodayDisclosureInner'].sort());
console.log('PASS: exact collapsed/expanded markup, 7 deterministic input cases, four call sites, action hooks, isolated globals');

