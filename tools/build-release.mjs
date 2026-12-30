import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const VERSION = JSON.parse(fs.readFileSync('release/release.json','utf8')).version;
execFileSync(process.execPath, ['tools/generate-release-notes.mjs', '--check'], {stdio:'inherit'});
const DIST = 'dist';
const ORDERED_APP_JS = Array.from({length: 12}, (_, i) => 'assets/js/' + String(i + 1).padStart(2, '0') + '-nexus.js');
const JS = [...ORDERED_APP_JS.slice(0,3), 'assets/js/nexus-preparation-ledger.js', 'assets/js/nexus-preparation-bridge.js', 'assets/js/nexus-formulation-stock.js', 'assets/js/nexus-prepared-dose-transaction.js', 'assets/js/nexus-write-coordinator.js', 'assets/js/nexus-historical-reconciliation.js', ...ORDERED_APP_JS.slice(3,6), 'assets/js/nexus-compound-presentation.js', ...ORDERED_APP_JS.slice(6)];
const CSS = ['assets/css/nexus.css', 'assets/css/nexus-disclosures.css', 'assets/css/nexus-contrast.css', 'assets/css/nexus-hybrid-preview.css'];
const ICONS = ['assets/icons/nexus-icon-180.png', 'assets/icons/nexus-icon-192.png', 'assets/icons/nexus-icon-512.png', 'assets/icons/nexus-icon-1024.png'];
const LIVE_FILES = ['index.html', ...CSS, ...JS, ...ICONS];
const missing = LIVE_FILES.filter(file => !fs.existsSync(file));
if (missing.length) throw Error('Missing release files: ' + missing.join(', '));
fs.mkdirSync(DIST, {recursive: true});

const html = fs.readFileSync('index.html', 'utf8');
if (!html.includes('<title>Nexus · '+VERSION+'</title>')) throw Error('Displayed app title version differs from release/release.json');
const listedJS = [...html.matchAll(/<script src="(assets\/js\/[^"]+)"\s*><\/script>/g)].map(m => m[1]);
const listedCSS = [...html.matchAll(/<link rel="stylesheet" href="(assets\/css\/[^"]+)"\s*>/g)].map(m => m[1]);
if (JSON.stringify(listedJS) !== JSON.stringify(JS)) throw Error('App script inventory or order differs from release contract');
if (JSON.stringify(listedCSS) !== JSON.stringify(CSS)) throw Error('App stylesheet inventory or order differs from release contract');
const styles = CSS.map(file => fs.readFileSync(file, 'utf8')
  .split('\n').filter(line => !line.trimStart().startsWith('@import')).join('\n')).join('\n');
let demo = html;
for (const file of CSS) {
  const tag = '<link rel="stylesheet" href="' + file + '">';
  if (!demo.includes(tag)) throw Error('Missing CSS tag: ' + file);
  demo = demo.replace(tag, file === CSS[0] ? '<style>\n' + styles + '\n</style>' : '');
}
const boot = 'sinceLastVisitSummary = computeSinceLastVisit();';
for (const file of JS) {
  const tag = '<script src="' + file + '"></script>';
  if (!demo.includes(tag)) throw Error('Missing script tag: ' + file);
  let code = fs.readFileSync(file, 'utf8');
  if (file === JS[JS.length - 1]) {
    if (!code.includes(boot)) throw Error('DEMO bootstrap location not found');
    code = code.replace(boot, [
      '// FULL-APP DEMO: never use real saved data; insert fictional fixtures before render.',
      '_demoActive = true;',
      'state = buildDemoState("weight_loss");',
      'state.profile.onboardingDone = true;',
      'state.settings.lastSeenChangelog = CURRENT_CHANGELOG_VERSION;',
      boot
    ].join('\n'));
  }
  // An inline closing script tag must not terminate the encompassing script block.
  code = code.replace(/<\/script/gi, '<\\/script');
  demo = demo.replace(tag, '<script>\n' + code + '\n</script>');
}
if (demo.includes('<script src=') || demo.includes('href="assets/css/'))
  throw Error('Standalone demo still references relative script/style assets');

// Fully embed production icon pixels into the standalone full-app demo.
for (const icon of ICONS) {
  if (!demo.includes('"' + icon + '"')) continue;
  demo = demo.replaceAll('"' + icon + '"', '"data:image/png;base64,' + fs.readFileSync(icon).toString('base64') + '"');
}
const storageBootstrap = String.raw`(function(){
  'use strict';
  const records = new Map();
  const memory = {
    getItem: key => records.has(String(key)) ? records.get(String(key)) : null,
    setItem: (key, value) => records.set(String(key), String(value)),
    removeItem: key => records.delete(String(key)),
    clear: () => records.clear(),
    key: index => Array.from(records.keys())[index] ?? null,
    get length(){ return records.size; }
  };
  // Fail closed if the browser refuses isolation; never fall back to LIVE storage.
  Object.defineProperty(window, 'localStorage', {value: memory, configurable: false});
  Object.defineProperty(window, 'sessionStorage', {value: memory, configurable: false});
  if (window.localStorage !== memory || window.sessionStorage !== memory)
    throw Error('Standalone DEMO storage isolation failed');
  window.__NEXUS_FULL_APP_DEMO__ = true;
  window.fetch = () => Promise.reject(new Error('Network disabled in fictional full-app demo'));
  window.XMLHttpRequest = function(){ throw Error('Network disabled in fictional full-app demo'); };
  if (navigator.sendBeacon) navigator.sendBeacon = () => false;
})();`;
const firstScript = demo.indexOf('<script>');
if (firstScript < 0) throw Error('Could not locate DEMO script injection point');
demo = demo.slice(0, firstScript) + '<script>\n' + storageBootstrap + '\n</script>\n' + demo.slice(firstScript);
demo = demo.replace('</head>', '<meta name="robots" content="noindex,nofollow">\n<meta name="nexus-data-mode" content="fictional-isolated">\n</head>');
// Keep the fictional-data marker visible in the main app, without obscuring modals.
// The standalone file must not expose Change/Exit buttons that can leave demo state.
const bannerStart=demo.indexOf('<div id="demo-banner"');
const bannerEnd=demo.indexOf('</div>',bannerStart);
if(bannerStart<0||bannerEnd<0)throw Error('Expected demo banner missing');
const safeBanner='<div id="demo-banner" style="display:block;position:fixed;top:0;left:0;right:0;z-index:60;background:#F9C87D;color:#000;font:700 11px sans-serif;text-align:center;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top));letter-spacing:.4px">FICTIONAL FULL-APP DEMO — No live data</div>';
demo=demo.slice(0,bannerStart)+safeBanner+demo.slice(bannerEnd+6);
demo=demo.replace('</head>','<style>body{padding-top:calc(38px + env(safe-area-inset-top));}</style>\n</head>');
if(demo.includes('onclick="exitDemoMode()"')||demo.includes('onclick="demoPickerModal()"'))throw Error('Standalone DEMO must not expose live-mode controls');
const demoFile = path.join(DIST, 'Nexus_' + VERSION + '_FULL_DEMO.html');
const liveFile = path.join(DIST, 'Nexus_' + VERSION + '_LIVE_GitHub.zip');
fs.writeFileSync(demoFile, demo, 'utf8');

// Optional online-font FULL-APP DEMO: identical isolated fictional application,
// but restores the approved LIVE Google Fonts stylesheet for served/browser QA.
// The ordinary standalone/offline DEMO remains fully self-contained with safe
// system-font fallback; this variant must never be used as proof of offline fonts.
const fontImport=fs.readFileSync(CSS[0],'utf8').match(/@import url\('([^']+)'\)/)?.[1];
if(!fontImport || !fontImport.startsWith('https://fonts.googleapis.com/'))
  throw Error('Approved Nexus font stylesheet is missing from LIVE CSS');
const fontPreviewFile=path.join(DIST,'Nexus_'+VERSION+'_ONLINE_FONT_QA_FULL_DEMO.html');
let fontPreview=demo.replace('</head>','<link rel="stylesheet" href="'+fontImport+'" data-nexus-font-qa="optional-network">\n</head>');
const fontCheck=String.raw`<div id="nx-font-qa-status" role="status" style="position:fixed;right:8px;top:calc(42px + env(safe-area-inset-top));padding:5px 9px;background:#292436;color:#fff;border:1px solid #b99ae5;border-radius:9px;z-index:75;font:12px sans-serif;max-width:240px">Fonts: checking…</div>
<script>(async function(){
 const names=['DM Sans','Fraunces','DM Mono'];
 const el=document.getElementById('nx-font-qa-status');
 try{
   await Promise.all(names.map(name=>document.fonts.load('14px "'+name+'"')));
   await document.fonts.ready;
   const loaded=names.filter(name=>Array.from(document.fonts).some(face=>face.family.replaceAll('"','').replaceAll("'",'')===name&&face.status==='loaded'));
   el.textContent=loaded.length===names.length?'Fonts: all 3 loaded ✓':'Font fallback: '+names.filter(name=>!loaded.includes(name)).join(', ');
   el.dataset.fontQa=loaded.length===names.length?'pass':'fallback';
 }catch(e){el.textContent='Font network unavailable — fallback';el.dataset.fontQa='fallback';}
})();</script>`;
fontPreview=fontPreview.replace('</body>',fontCheck+'\n</body>');
fs.writeFileSync(fontPreviewFile,fontPreview,'utf8');

// A standalone 1.8MB HTML file is often displayed as an inert attachment inside
// messaging/document viewers rather than opened in a full JavaScript browser.
// Exact-source isolated historical deletion-warning fixture for physical Safari acceptance.
// Only changes the standalone in-memory FULL DEMO. No production route or storage writes.
const orphanBoot = 'sinceLastVisitSummary = computeSinceLastVisit();';
const orphanFixture = String.raw`
  (function(){
    const sampleKit={
      id:990077, name:'Retatrutide', activeKit:true, vialMg:10, totalVials:2,
      openedVials:2, _vialsBackfilled:true, _vialsRepaired:true,
      vials:[
        {id:'fictional-original-vial',status:'empty',vialMg:10,remainingMg:0,sequenceNumber:1,reconDate:'2026-10-15T08:00:00'},
        {id:'fictional-current-vial',status:'open',vialMg:10,remainingMg:7,sequenceNumber:2,reconDate:'2026-10-27T08:00:00'}
      ],wasteLog:[]
    };
    state.supplies=[sampleKit];
    state.preparedDoses=[{
      id:990078,compound:'Retatrutide',amountEach:2,unit:'mg',count:5,
      remainingCount:3,allocations:[{kitId:990077,amount:10}],
      createdAt:'2026-10-15T08:00:00'
    }];
    window.__NEXUS_ORPHAN_QA__ = {
      initialStock:7,
      openWarning:()=>{
        const record=state.preparedDoses.find(p=>p.id===990078);
        if(record)deletePreparedDoseModal(record);
      },
      snapshot:()=>({
        count:state.preparedDoses.length,
        originalMg:state.supplies[0]?.vials[0]?.remainingMg,
        currentMg:state.supplies[0]?.vials[1]?.remainingMg
      })
    };
    window.addEventListener('load',()=>window.__NEXUS_ORPHAN_QA__.openWarning(),{once:true});
  })();
`;
if(!demo.includes(orphanBoot)) throw Error('Orphan fixture bootstrap anchor missing');
let orphanDemo=demo.replace(orphanBoot,orphanFixture+'\n'+orphanBoot);
orphanDemo=orphanDemo.replace('FICTIONAL FULL-APP DEMO — No live data',
  'FICTIONAL LEGACY SOURCE WARNING TEST — No live data');
orphanDemo=orphanDemo.replace('</head>','<meta name="nexus-qa-fixture" content="legacy-prepared-missing-vial-id">\n</head>');
const orphanDemoFile=path.join(DIST,'Nexus_'+VERSION+'_ORPHAN_WARNING_FULL_DEMO.html');
fs.writeFileSync(orphanDemoFile,orphanDemo,'utf8');
const orphanZip=path.join(DIST,'Nexus_'+VERSION+'_ORPHAN_WARNING_IPHONE_OPEN_ME.zip');
execFileSync('python3',['-c',[
  'import zipfile,sys',
  "with zipfile.ZipFile(sys.argv[1],'w',compression=zipfile.ZIP_DEFLATED) as z:",
  " z.write(sys.argv[2],'index.html')",
  " z.writestr('README_OPEN_FIRST.txt',sys.argv[3])"
].join('\n'),orphanZip,orphanDemoFile,
  'NEXUS — FICTIONAL HISTORICAL PREPARED-DOSE WARNING TEST\nOpen index.html in Safari after extracting. The delete confirmation opens automatically. Tap Delete & Return to Vial; expect source-unverified warning and dialog stays open. No real records, persistent storage, imports or sync. This is not the production application.']);
// Ship the SAME isolated DEMO as index.html inside an easy-to-extract ZIP too.
// This adds a delivery option, not a separate reconstructed app.
const offlineDemoZip = path.join(DIST, 'Nexus_' + VERSION + '_OFFLINE_FULL_DEMO_OPEN_ME.zip');
const readme = [
  'NEXUS ' + VERSION + ' — COMPLETE FICTIONAL FULL-APP DEMO',
  '',
  '1. Download this ZIP file.',
  '2. Extract it using your device’s normal unzip option.',
  '3. Open index.html in Safari or Chrome.',
  '',
  'The ChatGPT attachment viewer and some Files/Quick Look previews do not',
  'run standalone JavaScript apps. Download and open it in a browser instead.',
  '',
  'No live data, imports, sync or stored user records are used.',
  'The complete application is in one HTML file, using isolated fictional data.',
  'This is a design candidate; it does not replace the published Nexus app.'
].join('\n');
execFileSync('python3', ['-c', [
  'import zipfile,sys',
  "with zipfile.ZipFile(sys.argv[1], 'w', compression=zipfile.ZIP_DEFLATED) as z:",
  " z.write(sys.argv[2], 'index.html')",
  " z.writestr('README_OPEN_FIRST.txt', sys.argv[3])"
].join('\n'), offlineDemoZip, demoFile, readme]);
execFileSync('python3', ['-c', [
 'import zipfile,sys',
 "with zipfile.ZipFile(sys.argv[1], 'w', compression=zipfile.ZIP_DEFLATED) as z:",
 ' for name in sys.argv[2:]: z.write(name, name)'
].join('\n'), liveFile, ...LIVE_FILES]);
// pull_request jobs check out a synthetic merge commit by default. Record the
// verified PR HEAD SHA in candidate artifacts instead of mislabelling the
// ephemeral merge SHA as the branch source. Release files remain exact checkout
// bytes; this metadata identifies the actual source ref for independent parity.
function releaseSourceCommit(){
  const eventPath=process.env.GITHUB_EVENT_PATH;
  if(eventPath){
    try {
      const event=JSON.parse(fs.readFileSync(eventPath,'utf8'));
      const head=event.pull_request?.head?.sha;
      if(typeof head==='string' && /^[0-9a-f]{40}$/.test(head))return head;
    }catch(error){
      console.warn('Cannot inspect GitHub event payload for PR head',error.message);
    }
  }
  return process.env.GITHUB_SHA || 'local-checkout-unverified';
}
const manifest = {
 version: VERSION,
 source_commit: releaseSourceCommit(),
 live_files: LIVE_FILES,
 live_zip: path.basename(liveFile),
 standalone_demo: path.basename(demoFile),
 offline_demo_zip: path.basename(offlineDemoZip),
 online_font_qa_demo: path.basename(fontPreviewFile),
 orphan_warning_demo: path.basename(orphanDemoFile),
 orphan_warning_zip: path.basename(orphanZip),
 demo_storage: 'ephemeral in-memory only',
 demo_fixture: 'buildDemoState(weight_loss)',
 demo_sync: 'disabled',
 physical_iPhone_tested: false
};
fs.writeFileSync(path.join(DIST, 'Nexus_' + VERSION + '_BUILD_MANIFEST.json'), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({demoFile, offlineDemoZip, liveFile, manifest}, null, 2));
