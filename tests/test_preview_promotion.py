import importlib.util, os, unittest, urllib.error
from pathlib import Path
from unittest.mock import patch
spec=importlib.util.spec_from_file_location("promotion",Path(__file__).parents[1]/"tools/nexus_preview_promote.py")
p=importlib.util.module_from_spec(spec); spec.loader.exec_module(p)
OLD="11111111-1111-1111-1111-111111111111"
NEW="22222222-2222-2222-2222-222222222222"
class PromotionTest(unittest.TestCase):
    def setUp(self):
        self.active=OLD; self.writes=[]; self.gates=0
        self.parts={"worker.mjs":b"main","preview-payload.mjs":b"payload"}
        self.manifest={"head":"a"*40}
    def cf(self, suffix, token, obj=None, multipart=None):
        self.assertEqual(token,"fake-test")
        if suffix=="/subdomain": return {"enabled":True,"previews_enabled":False}
        if suffix=="/deployments" and obj is None: return {"deployments":[{"versions":[{"version_id":self.active,"percentage":100}]}]}
        self.writes.append(suffix)
        if suffix=="/versions":
            self.assertIn(b'"bindings": []',multipart[0]); return {"id":NEW}
        if suffix=="/deployments":
            self.active=obj["versions"][0]["version_id"]; return {}
        raise AssertionError(suffix)
    def denied(self,*a,**k): raise urllib.error.HTTPError(a[0],403,"Denied",{},None)
    def gate(self): self.gates+=1
    def run_promotion(self,request=None,gate=None):
        with patch.dict(os.environ,{"CF_PREVIEW_TOKEN":"fake-test"}),patch.object(p,"request",request or self.denied),patch.object(p,"cf_call",self.cf),patch.object(p,"access_gate",gate or self.gate):
            p.promote(self.parts,self.manifest)
    def test_success(self):
        self.run_promotion(); self.assertEqual(self.active,NEW); self.assertEqual(self.writes,["/versions","/deployments"]); self.assertEqual(self.gates,3)
    def test_credential_scope_failure(self):
        def allowed(*a,**k):
            from contextlib import nullcontext
            return nullcontext(None)
        with self.assertRaisesRegex(RuntimeError,"unexpectedly accepted"):
            self.run_promotion(request=allowed)
        self.assertEqual(self.writes,[])
    def test_access_failure_no_writes(self):
        def fail(): raise RuntimeError("Access unavailable")
        with self.assertRaisesRegex(RuntimeError,"Access unavailable"): self.run_promotion(gate=fail)
        self.assertEqual(self.writes,[])
    def test_post_deployment_access_failure_rolls_back(self):
        def fail_after(): self.gates+=1; self.assertNotEqual(self.gates,3)
        with self.assertRaisesRegex(RuntimeError,"previous preview version restored"): self.run_promotion(gate=fail_after)
        self.assertEqual(self.active,OLD); self.assertEqual(self.writes,["/versions","/deployments","/deployments"])
if __name__=="__main__": unittest.main()
