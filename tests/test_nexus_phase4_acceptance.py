import json
import pathlib
import sys
import unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools"))
import nexus_phase4_acceptance as a


class RuntimeBoundaryTests(unittest.TestCase):
    def setUp(self):
        self.old = {
            "assets/js/07-nexus.js": b"before\n" + a.DISCLOSURE + b"\nexact helper\n" + a.NEXT + b"() {}",
            "assets/js/08-nexus.js": b"exact icons\nfunction nxCompoundStatusHistoryHTML() {}",
            "assets/js/02-nexus.js": b"before\n" + a.META_START + b"\nold\n" + a.META_END + b"\nafter",
            "index.html": b'<title>Nexus \xc2\xb7 v0.9.27-beta.7</title>\n<script src="assets/js/07-nexus.js"></script>',
        }
        self.new = {
            "assets/js/07-nexus.js": b"before\n" + a.NEXT + b"() {}",
            "assets/js/08-nexus.js": b"function nxCompoundStatusHistoryHTML() {}",
            "assets/js/02-nexus.js": b"before\n" + a.META_START + b"\nnew\n" + a.META_END + b"\nafter",
            "index.html": b'<title>Nexus \xc2\xb7 v0.9.27-beta.7.1</title>\n<script src="assets/js/nexus-compound-presentation.js"></script>\n<script src="assets/js/07-nexus.js"></script>',
            a.MODULE: b"exact icons\n" + a.DISCLOSURE + b"\nexact helper\n",
        }
        self.paths = a.RUNTIME | a.RELEASE
    def validate(self):
        a.validate_runtime(self.old.__getitem__, self.new.__getitem__, self.paths)
    def test_exact_relocation(self):
        self.validate()
    def test_writer_change_rejected(self):
        self.paths = self.paths | {"assets/js/nexus-write-coordinator.js"}
        with self.assertRaises(ValueError): self.validate()
    def test_schedule_change_rejected(self):
        self.paths = self.paths | {"assets/js/11-nexus.js"}
        with self.assertRaises(ValueError): self.validate()
    def test_unexpected_calculator_change_rejected(self):
        self.paths = self.paths | {"assets/js/05-nexus.js"}
        with self.assertRaises(ValueError): self.validate()
    def test_hidden_js07_mutation_rejected(self):
        self.new["assets/js/07-nexus.js"] += b"state = {}"
        with self.assertRaises(ValueError): self.validate()
    def test_hidden_generated_metadata_mutation_rejected(self):
        self.new["assets/js/02-nexus.js"] += b"state = {}"
        with self.assertRaises(ValueError): self.validate()
    def test_helper_mutation_rejected(self):
        self.new[a.MODULE] += b"state = {}"
        with self.assertRaises(ValueError): self.validate()
    def test_index_mutation_rejected(self):
        self.new["index.html"] += b"<script>unexpected()</script>"
        with self.assertRaises(ValueError): self.validate()
    def test_archive_mutation_rejected(self):
        with self.assertRaises(ValueError): a.validate_archives(lambda _: b"modified history")


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.old = {"version":"v0.9.27-beta.7","publication":{"status":"published","publishedAt":"date","commit":"commit"},
                    "headline":"previous","changes":[{"key":"x"}],"dataImpact":"none"}
        self.new = {"version":a.VERSION,"publication":{"status":"pending","publishedAt":None,"commit":None},
                    "source":{"baselineMainCommit":a.BASE,"pullRequest":191,"mergedAppCommit":None},
                    "privacyChanged":False,"permissionsChanged":False}
        self.hist = {"schemaVersion":1,"releases":[{"version":"v0.9.27-beta.6"}]}
        self.next_hist = {"schemaVersion":1,"releases":[{"version":self.old["version"],"publishedAt":"date","sourceCommit":"commit","title":"previous","changes":self.old["changes"],"dataImpact":"none"}]+self.hist["releases"]}
    def validate(self):
        a.validate_release(lambda name: json.dumps(self.old if name.endswith("release.json") else self.hist),
                           lambda name: json.dumps(self.new if name.endswith("release.json") else self.next_hist))
    def test_pending_release(self): self.validate()
    def test_publication_claim_rejected(self):
        self.new["publication"]["status"]="published"
        with self.assertRaises(ValueError): self.validate()
    def test_history_loss_rejected(self):
        self.next_hist["releases"].pop()
        with self.assertRaises(ValueError): self.validate()
    def test_previous_release_change_rejected(self):
        self.next_hist["releases"][0]["title"]="changed"
        with self.assertRaises(ValueError): self.validate()
