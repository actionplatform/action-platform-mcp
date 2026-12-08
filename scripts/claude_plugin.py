"""Builds and validates the tree the Claude plugin directory reads: `python3 scripts/claude_plugin.py build <out>` or `check <tree> [--listing]`."""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ".claude-plugin/plugin.json"
SOURCE_VERSION = ROOT / MANIFEST
DIRECTORY = ROOT / "directory"
SKILLS = ROOT / "skills"
ALLOWED_SUFFIXES = {".md", ".txt", ".json", ".yaml", ".yml", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico"}
ALLOWED_NAMES = {"LICENSE", "LICENSE.md", "LICENSE.txt", ".gitignore"}
FORBIDDEN_NAMES = {"AGENTS.md", "CLAUDE.md"}
MAX_DESCRIPTION = 120
SEMVER = re.compile(r"^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$")
REQUIRED_URLS = ("documentationUrl", "supportUrl")
LISTING_URLS = ("privacyPolicyUrl", "termsOfServiceUrl")
REQUIRED_FIELDS = ("name", "displayName", "version", "description", "homepage", "repository", "license")


def version() -> str:
    return json.loads(SOURCE_VERSION.read_text(encoding="utf-8"))["version"]


def build(out: Path) -> None:
    if out.exists():
        shutil.rmtree(out)

    shutil.copytree(DIRECTORY, out)
    shutil.copytree(SKILLS, out / "skills")
    shutil.copyfile(ROOT / "LICENSE", out / "LICENSE")

    manifest = out / MANIFEST
    data = json.loads(manifest.read_text(encoding="utf-8"))
    ordered = {"name": data.pop("name"), "displayName": data.pop("displayName"), "version": version()}
    ordered.update(data)
    manifest.write_text(json.dumps(ordered, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def tree_errors(tree: Path) -> list[str]:
    errors: list[str] = []

    for path in sorted(tree.rglob("*")):
        relative = path.relative_to(tree).as_posix()

        if path.is_symlink():
            errors.append(f"{relative}: symlinks are not accepted")
            continue

        if not path.is_file():
            continue

        accepted = path.name in ALLOWED_NAMES or path.suffix.lower() in ALLOWED_SUFFIXES

        if path.name in FORBIDDEN_NAMES or not accepted:
            errors.append(f"{relative}: file type is not accepted")

    return errors


def manifest_errors(tree: Path, listing: bool) -> list[str]:
    path = tree / MANIFEST

    if not path.is_file():
        return [f"{MANIFEST}: missing at the root"]

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        return [f"{MANIFEST}: invalid JSON ({error})"]

    errors = [f"{MANIFEST}: {key} is missing" for key in REQUIRED_FIELDS if not data.get(key)]

    if not SEMVER.match(str(data.get("version", ""))):
        errors.append(f"{MANIFEST}: version is not semver")

    description = str(data.get("description", ""))

    if len(description) > MAX_DESCRIPTION:
        errors.append(f"{MANIFEST}: description is over {MAX_DESCRIPTION} characters")

    for key in REQUIRED_URLS + (LISTING_URLS if listing else ()):
        if not str(data.get(key, "")).startswith("https://"):
            errors.append(f"{MANIFEST}: {key} is missing or not https")

    keywords = data.get("keywords")

    if not isinstance(keywords, list) or not keywords or not all(isinstance(k, str) and k for k in keywords):
        errors.append(f"{MANIFEST}: keywords must be a non-empty list of strings")

    errors.extend(path_errors(tree, data))
    errors.extend(skill_errors(tree, data))

    return errors


def path_errors(tree: Path, data: dict) -> list[str]:
    errors: list[str] = []

    for key in ("icon", "skills", "mcpServers"):
        value = data.get(key)

        if isinstance(value, str) and not (tree / value).exists():
            errors.append(f"{MANIFEST}: {key} points at missing path {value}")

    return errors


def skill_errors(tree: Path, data: dict) -> list[str]:
    skills = data.get("skills")

    if not isinstance(skills, str) or not (tree / skills).is_dir():
        return []

    folders = [p for p in (tree / skills).iterdir() if p.is_dir()]
    errors = [f"{skills}{p.name}: SKILL.md is missing" for p in folders if not (p / "SKILL.md").is_file()]

    if not folders:
        errors.append(f"{skills}: no skill found")

    return errors


def drift_errors() -> list[str]:
    codex = json.loads((ROOT / ".codex-plugin/plugin.json").read_text(encoding="utf-8"))["version"]

    if codex != version():
        return [f".codex-plugin/plugin.json: version {codex} differs from {MANIFEST} {version()}"]

    return []


def check(tree: Path, listing: bool = False) -> list[str]:
    return tree_errors(tree) + manifest_errors(tree, listing)


def main(argv: list[str]) -> int:
    command = argv[1] if len(argv) > 1 else ""
    target = Path(argv[2]) if len(argv) > 2 else None

    if command == "build" and target:
        build(target)
        errors = check(target)
    elif command == "check" and target:
        errors = check(target, listing="--listing" in argv)
    elif command == "drift":
        errors = drift_errors()
    else:
        print(__doc__)
        return 2

    for error in errors:
        print(error)

    print(f"{command}: {len(errors)} problem(s)")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
