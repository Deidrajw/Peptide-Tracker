import json,pathlib,sys,tempfile,unittest,zipfile
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/"tools"))
from nexus_host_preview import *
class HostTests(unittest.TestCase):
    def setUp(self):
        t=tempfile.TemporaryDirectory();self.addCleanup(t.cleanup);self.d=pathlib.Path(t.name)
        self.src={"head":"a"*40,"checkout":"b"*40,"run":"123","attempt":"1"}
        self.ident={"head":self.src["head"],"checkout":self.src["checkout"],"runId":self.src["run"],"attempt":self.src["attempt"]}
        self.name="Nexus_v1.0.0_FULL_DEMO.html"
        self.demo=b"FICTIONAL FULL-APP DEMO fictional-isolated Network disabled in fictional full-app demo Object.defineProperty(window, 'localStorage' Object.defineProperty(window, 'sessionStorage'"
        (self.d/self.name).write_bytes(self.demo)
        self.e={"stage":"early","version":"v1.0.0",**self.src,"canonical_files":{self.name:{"sha256":sha(self.demo),"bytes":len(self.demo)}},"comprehensive_browser":"NOT TESTED","reported_browser_scripts":0}
        self.save()
    def save(self):
        (self.d/f"Nexus-{self.e['stage']}-review-evidence.json").write_text(json.dumps(self.e))
    def final(self):
        self.e.update(stage="final",comprehensive_browser="PASS",reported_browser_scripts=24);self.save()
        (self.d/"Nexus-browser-qualification.json").write_text(json.dumps(dict(source=self.ident,pass_=True,reportedTests=24,expectedTests=24,errors=[])|{"pass":True}))
        self.smoke={"source":self.ident,"demo_sha256":sha(self.demo),"pass":True,"cases":[{"width":w,"theme":t,"pass":True} for w in (320,390) for t in ("light","dark")]}
        (self.d/"Nexus-host-preview-smoke.json").write_text(json.dumps(self.smoke))
    def test_early_allowlist(self):
        r=build(self.d,"early",**self.src);self.assertEqual(r["deployment"],"NOT AUTHORIZED")
        with zipfile.ZipFile(self.d/"Nexus-early-host-preview.zip") as z:
            self.assertEqual(z.namelist(),["index.html","_headers","robots.txt"]);self.assertEqual(z.read("index.html"),self.demo);self.assertIn(b"connect-src 'none'",z.read("_headers"))
    def test_wrong_head(self):
        with self.assertRaises(ValueError):build(self.d,"early",**(self.src|{"head":"c"*40}))
    def test_hash_tamper(self):
        (self.d/self.name).write_bytes(self.demo+b"x")
        with self.assertRaises(ValueError):build(self.d,"early",**self.src)
    def test_external_script(self):
        b=self.demo+b'<script src="https://example.org/x.js"></script>';(self.d/self.name).write_bytes(b);self.e["canonical_files"][self.name]={"bytes":len(b),"sha256":sha(b)};self.save()
        with self.assertRaises(ValueError):build(self.d,"early",**self.src)
    def test_final(self):
        self.final();self.assertEqual(build(self.d,"final",**self.src)["host_smoke"],"PASS")
    def test_final_missing_smoke(self):
        self.final();(self.d/"Nexus-host-preview-smoke.json").unlink()
        with self.assertRaises(FileNotFoundError):build(self.d,"final",**self.src)
    def test_final_wrong_attempt(self):
        self.final();self.smoke["source"]=self.ident|{"attempt":"2"};(self.d/"Nexus-host-preview-smoke.json").write_text(json.dumps(self.smoke))
        with self.assertRaises(ValueError):build(self.d,"final",**self.src)
    def test_final_duplicate_case(self):
        self.final();self.smoke["cases"][0]=self.smoke["cases"][1];(self.d/"Nexus-host-preview-smoke.json").write_text(json.dumps(self.smoke))
        with self.assertRaises(ValueError):build(self.d,"final",**self.src)
if __name__=="__main__":unittest.main()
