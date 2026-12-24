import json,pathlib,sys,tempfile,unittest,zipfile,subprocess
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/"tools"))
from nexus_worker_candidate import *
class WorkerTests(unittest.TestCase):
    def setUp(self):
        t=tempfile.TemporaryDirectory();self.addCleanup(t.cleanup);self.d=pathlib.Path(t.name)
        self.ident={"head":"a"*40,"checkout":"b"*40,"run":"123","attempt":"1"}
        self.demo=b"FICTIONAL FULL-APP DEMO fictional-isolated Network disabled in fictional full-app demo Object.defineProperty(window, 'localStorage' Object.defineProperty(window, 'sessionStorage'"
        self.name="Nexus_v1.0.0_FULL_DEMO.html";(self.d/self.name).write_bytes(self.demo)
        self.z=self.d/"Nexus-final-host-preview.zip"; self.e={"stage":"final","version":"v1.0.0",**self.ident,"browser":"PASS","host_smoke":"PASS","demo_sha256":sha(self.demo)}
        self.writezip()
    def writezip(self,extra=None,h=None):
        with zipfile.ZipFile(self.z,"w") as z:
            z.writestr("index.html",self.demo);z.writestr("_headers",header_file() if h is None else h);z.writestr("robots.txt",ROBOTS)
            if extra:z.writestr(extra,b"private")
        self.e["zip_sha256"]=sha(self.z.read_bytes());self.save()
    def save(self): (self.d/"Nexus-final-host-preview-evidence.json").write_text(json.dumps(self.e))
    def test_success_and_runtime(self):
        r=build(self.d,**self.ident);self.assertEqual(r["demo_sha256"],sha(self.demo))
        with zipfile.ZipFile(self.d/"Nexus-qualified-worker-candidate.zip") as z:
            self.assertEqual(z.namelist(),["worker.mjs","preview-payload.mjs","wrangler.json","qualification.json"]);z.extractall(self.d/"candidate")
        subprocess.run(["node",str(pathlib.Path(__file__).resolve().parents[1]/"tools/validate-worker-candidate.mjs"),str(self.d/"candidate")],check=True)
    def test_wrong_head(self):
        with self.assertRaises(ValueError):build(self.d,**(self.ident|{"head":"c"*40}))
    def test_early(self):
        self.e["stage"]="early";self.save()
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_failed_smoke(self):
        self.e["host_smoke"]="FAIL";self.save()
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_extra_private_file(self):
        self.writezip(extra="LIVE.zip")
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_header_change(self):
        self.writezip(h="/*\n")
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_zip_tamper(self):
        self.z.write_bytes(self.z.read_bytes()+b"x")
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_canonical_mismatch(self):
        (self.d/self.name).write_bytes(b"unsafe")
        with self.assertRaises(ValueError):build(self.d,**self.ident)
    def test_deterministic(self):
        build(self.d,**self.ident);p=self.d/"Nexus-qualified-worker-candidate.zip";a=p.read_bytes();p.unlink()
        build(self.d,**self.ident);self.assertEqual(a,p.read_bytes())
if __name__=="__main__":unittest.main()
