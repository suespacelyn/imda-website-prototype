#!/usr/bin/env python3
"""Build the front-end handover package for the build vendor.

Run from anywhere:  python3 tools/build-handover.py

What it does
- Copies the production files (HTML, css, js, assets, docs, README.md).
- Leaves out prototype-only files: the handover panel (css/handover.css,
  js/handover.js) and this tools folder.
- Removes the PROTOTYPE ONLY handover tags from every HTML page.
- Writes ../handover/imda-frontend-handover.zip next to the prototype folder.
"""
import re
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT.parent / "handover"
STAGE = OUT_DIR / "imda-frontend-handover"
ZIP = OUT_DIR / "imda-frontend-handover.zip"

INCLUDE_DIRS = ["css", "js", "assets", "docs"]
EXCLUDE = {"css/handover.css", "js/handover.js"}
SKIP_NAMES = {".DS_Store"}

HANDOVER_TAGS = re.compile(
    r'\n?<!-- PROTOTYPE ONLY: handover panel, remove in production -->\n'
    r'(<link rel="stylesheet" href="css/handover\.css[^"]*">|<script src="js/handover\.js[^"]*"></script>)'
)


def main():
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True)

    count = 0
    for html in sorted(ROOT.glob("*.html")):
        text = HANDOVER_TAGS.sub("", html.read_text(encoding="utf-8"))
        assert "handover.js" not in text and "handover.css" not in text, html.name
        (STAGE / html.name).write_text(text, encoding="utf-8")
        count += 1

    for name in ["README.md"]:
        if (ROOT / name).exists():
            shutil.copy2(ROOT / name, STAGE / name)
            count += 1

    for d in INCLUDE_DIRS:
        for f in sorted((ROOT / d).rglob("*")):
            rel = f.relative_to(ROOT).as_posix()
            if f.is_dir() or rel in EXCLUDE or f.name in SKIP_NAMES:
                continue
            dest = STAGE / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, dest)
            count += 1

    if ZIP.exists():
        ZIP.unlink()
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(STAGE.rglob("*")):
            if f.is_file():
                z.write(f, Path("imda-frontend-handover") / f.relative_to(STAGE))

    print(f"{count} files packaged")
    print(f"Folder: {STAGE}")
    print(f"Zip:    {ZIP} ({ZIP.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
