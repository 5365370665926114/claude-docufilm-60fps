import unittest
from scripts.media_assets import classify_cc_license, safe_slug, download_item
from pathlib import Path
import tempfile


class LicensePolicyTests(unittest.TestCase):
    def test_cc0_is_cleared(self):
        self.assertEqual(classify_cc_license("CC0 1.0")[0], "cleared")

    def test_public_domain_mark_is_cleared(self):
        self.assertEqual(classify_cc_license("Public Domain Mark 1.0")[0], "cleared")

    def test_cc_by_requires_attribution(self):
        self.assertEqual(classify_cc_license("CC BY 4.0")[0], "cleared_with_attribution")
        self.assertEqual(classify_cc_license("cc-by-4.0")[0], "cleared_with_attribution")

    def test_noncommercial_is_blocked(self):
        self.assertEqual(classify_cc_license("CC BY-NC 4.0")[0], "not_approved")

    def test_no_derivatives_is_blocked(self):
        self.assertEqual(classify_cc_license("CC BY-ND 4.0")[0], "not_approved")

    def test_share_alike_needs_review(self):
        self.assertEqual(classify_cc_license("CC BY-SA 4.0")[0], "review_required")

    def test_unknown_needs_review(self):
        self.assertEqual(classify_cc_license("" )[0], "review_required")


class RightsGateTests(unittest.TestCase):
    def test_unknown_rights_cannot_download_without_review(self):
        item = {"id": "x", "provider": "openverse", "rights_status": "review_required", "direct_url": "https://example.com/photo.jpg"}
        with tempfile.TemporaryDirectory() as temp:
            with self.assertRaisesRegex(RuntimeError, "Rights review required"):
                download_item(item, Path(temp), "scene-01")


class PathSafetyTests(unittest.TestCase):
    def test_slug_removes_path_traversal(self):
        self.assertEqual(safe_slug("../../bad image/thing"), "bad-image-thing")


if __name__ == "__main__":
    unittest.main()
