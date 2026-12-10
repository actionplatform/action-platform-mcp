import json
import re
import sys
from pathlib import Path

SKILLS = Path(__file__).resolve().parent.parent / "skills"
TRIGGER = ("Use when", "Read before")
DEPRECATED = json.loads((Path(__file__).parent / "deprecated_tools.json").read_text())


def check(path):
    text = path.read_text()
    match = re.match(r"---\nname: (.+)\ndescription: (.+)\n---\n", text)

    if not match:
        return ["frontmatter must be name and description"]

    name, description = match.groups()
    problems = []

    if name != path.parent.name:
        problems.append(f"name {name!r} differs from the folder")

    if not any(marker in description for marker in TRIGGER):
        problems.append("description has no 'Use when' trigger")

    if "platform-rules" not in text and name != "platform-rules":
        problems.append("missing the platform-rules footer")

    for old, new in DEPRECATED.items():
        if re.search(rf"(?<![\w-]){re.escape(old)}(?![\w-])", text):
            problems.append(f"deprecated tool name {old!r}: use {new!r}")

    return problems


def main():
    failed = False

    for path in sorted(SKILLS.glob("*/SKILL.md")):
        for problem in check(path):
            failed = True
            print(f"{path.relative_to(SKILLS.parent)}: {problem}")

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
