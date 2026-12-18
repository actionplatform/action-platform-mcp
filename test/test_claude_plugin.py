import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import claude_plugin


class BuiltTree(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.tree = Path(self.dir.name) / "out"
        claude_plugin.build(self.tree)

    def manifest(self) -> dict:
        return json.loads((self.tree / claude_plugin.MANIFEST).read_text(encoding="utf-8"))

    def test_the_built_tree_passes_every_check(self):
        self.assertEqual(claude_plugin.check(self.tree), [])

    def test_the_version_is_the_one_of_the_source_manifest(self):
        self.assertEqual(self.manifest()["version"], claude_plugin.version())

    def test_the_tree_holds_only_the_plugin(self):
        top = {p.name for p in self.tree.iterdir()}

        self.assertEqual(top, {".claude-plugin", ".mcp.json", "LICENSE", "README.md", "hooks", "skills"})

    def test_no_script_and_no_agent_rules_ride_along(self):
        names = {p.name for p in self.tree.rglob("*") if p.is_file()}

        self.assertNotIn("AGENTS.md", names)
        self.assertFalse({n for n in names if n.endswith(".js")})

    def test_the_session_hooks_ship_with_both_trees(self):
        built = (self.tree / "hooks" / "hooks.json").read_text(encoding="utf-8")
        source = (claude_plugin.ROOT / "hooks" / "hooks.json").read_text(encoding="utf-8")
        events = json.loads(built)["hooks"]

        self.assertEqual(built, source)
        self.assertEqual(set(events), {"SessionStart", "SessionEnd"})
        self.assertTrue(all(g["hooks"][0]["command"].endswith("; exit 0") for v in events.values() for g in v))

    def test_every_skill_keeps_its_file(self):
        folders = [p for p in (self.tree / "skills").iterdir() if p.is_dir()]

        self.assertGreaterEqual(len(folders), 17)
        self.assertTrue(all((p / "SKILL.md").is_file() for p in folders))

    def test_a_file_type_the_directory_refuses_is_reported(self):
        (self.tree / "launch.js").write_text("x", encoding="utf-8")

        self.assertIn("launch.js: file type is not accepted", claude_plugin.check(self.tree))

    def test_agent_rules_are_reported(self):
        (self.tree / "AGENTS.md").write_text("x", encoding="utf-8")

        self.assertIn("AGENTS.md: file type is not accepted", claude_plugin.check(self.tree))

    def test_a_symlink_is_reported(self):
        (self.tree / "link.md").symlink_to(self.tree / "README.md")

        self.assertIn("link.md: symlinks are not accepted", claude_plugin.check(self.tree))

    def test_a_missing_manifest_is_reported(self):
        (self.tree / claude_plugin.MANIFEST).unlink()

        self.assertEqual(
            claude_plugin.check(self.tree),
            [f"{claude_plugin.MANIFEST}: missing at the root"],
        )

    def test_a_long_description_is_reported(self):
        self.rewrite(description="x" * 121)

        self.assertIn(
            f"{claude_plugin.MANIFEST}: description is over 120 characters",
            claude_plugin.check(self.tree),
        )

    def test_a_manifest_path_that_does_not_exist_is_reported(self):
        self.rewrite(icon="./missing.png")

        self.assertIn(
            f"{claude_plugin.MANIFEST}: icon points at missing path ./missing.png",
            claude_plugin.check(self.tree),
        )

    def test_a_skill_without_its_file_is_reported(self):
        (self.tree / "skills" / "release" / "SKILL.md").unlink()

        self.assertIn("./skills/release: SKILL.md is missing", claude_plugin.check(self.tree))

    def test_the_built_tree_passes_the_listing_check(self):
        self.assertEqual(claude_plugin.check(self.tree, listing=True), [])

    def test_the_listing_urls_are_asked_only_on_request(self):
        self.rewrite(privacyPolicyUrl="", termsOfServiceUrl="")

        self.assertEqual(claude_plugin.check(self.tree, listing=False), [])
        self.assertEqual(
            claude_plugin.check(self.tree, listing=True),
            [
                f"{claude_plugin.MANIFEST}: privacyPolicyUrl is missing or not https",
                f"{claude_plugin.MANIFEST}: termsOfServiceUrl is missing or not https",
            ],
        )

    def test_a_version_that_is_not_semver_is_reported(self):
        self.rewrite(version="latest")

        self.assertIn(f"{claude_plugin.MANIFEST}: version is not semver", claude_plugin.check(self.tree))

    def rewrite(self, **fields) -> None:
        path = self.tree / claude_plugin.MANIFEST
        data = json.loads(path.read_text(encoding="utf-8"))
        data.update(fields)
        path.write_text(json.dumps(data), encoding="utf-8")


class Drift(unittest.TestCase):
    def test_the_two_manifests_agree_on_the_version(self):
        self.assertEqual(claude_plugin.drift_errors(), [])

    def test_a_codex_manifest_on_another_version_is_reported(self):
        with mock.patch.object(claude_plugin, "version", return_value="9.9.9"):
            errors = claude_plugin.drift_errors()

        self.assertEqual(len(errors), 1)
        self.assertIn("differs from", errors[0])


if __name__ == "__main__":
    unittest.main()
