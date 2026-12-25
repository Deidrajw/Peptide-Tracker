"""Local source inventory and stale-host guards: no network beyond loopback."""
import functools
import http.server
import importlib.util
from pathlib import Path
import shutil
import tempfile
import threading
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location(
    "nexus_pages", Path(__file__).resolve().parents[1] / "tools/verify-pages.py")
pages = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(pages)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class PagesInventoryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / "source"
        self.root.mkdir()
        self.scripts = list(pages.BASE_SCRIPTS)
        self.styles = list(pages.BASE_STYLES)
        for name in self.scripts + self.styles + pages.PACKAGED_ICONS:
            self.file(name)
        self.index()

    def file(self, name):
        p = self.root / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(name.encode())

    def index(self):
        (self.root / "index.html").write_text(
            '<!doctype html>' +
            ''.join(f'<link rel="stylesheet" href="{n}">' for n in self.styles) +
            ''.join(f'<script src="{n}"></script>' for n in self.scripts) +
            '<link rel="icon" href="assets/icons/nexus-icon-192.png">')

    def test_complete_current_inventory(self):
        expected = ["index.html"] + self.styles + self.scripts + pages.PACKAGED_ICONS
        self.assertEqual(pages.source_inventory(self.root), expected)
        self.assertEqual(len(expected), 27)

    def test_additional_module_is_included(self):
        new = "assets/js/nexus-compound-presentation.js"
        self.file(new)
        self.scripts.insert(self.scripts.index("assets/js/07-nexus.js"), new)
        self.index()
        self.assertIn(new, pages.source_inventory(self.root))
        self.assertEqual(len(pages.source_inventory(self.root)), 28)

    def test_missing_base_module_rejected(self):
        self.scripts.remove("assets/js/nexus-write-coordinator.js")
        self.index()
        with self.assertRaises(ValueError):
            pages.source_inventory(self.root)

    def test_reordered_modules_rejected(self):
        self.scripts[0], self.scripts[1] = self.scripts[1], self.scripts[0]
        self.index()
        with self.assertRaises(ValueError):
            pages.source_inventory(self.root)

    def test_duplicate_modules_rejected(self):
        self.scripts.append(self.scripts[0])
        self.index()
        with self.assertRaises(ValueError):
            pages.source_inventory(self.root)

    def test_unsafe_path_rejected(self):
        self.scripts.append("assets/js/../private.js")
        self.index()
        with self.assertRaises(ValueError):
            pages.source_inventory(self.root)

    def test_missing_source_file_rejected(self):
        (self.root / self.scripts[0]).unlink()
        with self.assertRaises(ValueError):
            pages.source_inventory(self.root)

    def test_stale_previously_omitted_asset_rejected(self):
        new = "assets/js/nexus-compound-presentation.js"
        self.file(new)
        self.scripts.insert(self.scripts.index("assets/js/07-nexus.js"), new)
        self.index()
        hosted = Path(self.tmp.name) / "hosted"
        shutil.copytree(self.root, hosted)
        server = http.server.ThreadingHTTPServer(
            ("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(hosted)))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            url = f"http://127.0.0.1:{server.server_port}"
            with patch.object(pages, "ROOT", self.root):
                ok, evidence = pages.compare(url, "test")
                self.assertTrue(ok)
                self.assertEqual(evidence["file_count"], 28)
                for name in [new, "assets/js/nexus-write-coordinator.js",
                             "assets/css/nexus-hybrid-preview.css",
                             "assets/icons/nexus-icon-1024.png"]:
                    with self.subTest(name=name):
                        target = hosted / name
                        target.write_bytes(b"stale")
                        ok, evidence = pages.compare(url, "test")
                        self.assertFalse(ok)
                        self.assertEqual(evidence["failed_file"], name)
                        target.write_bytes((self.root / name).read_bytes())
        finally:
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == "__main__":
    unittest.main()
