"""
Build CHAPTER_4_IMPLEMENTATION.docx from CHAPTER_4_IMPLEMENTATION.md
Requires: pip install python-docx
Run from repo: python docs/report/generate_chapter4_docx.py
"""
import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt


def strip_inline_md(s: str) -> str:
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = s.replace("`", "")
    return s


def add_table_from_markdown(doc: Document, lines: list[str]) -> None:
    """First line is header row with |cells|; skip separator row."""
    rows_raw = []
    for ln in lines:
        if not ln.strip().startswith("|"):
            break
        if re.match(r"^\|\s*[-:]+\s*\|", ln.strip()):
            continue
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        rows_raw.append(cells)
    if len(rows_raw) < 1:
        return
    headers = rows_raw[0]
    body = rows_raw[1:]
    table = doc.add_table(rows=1 + len(body), cols=len(headers))
    table.style = "Table Grid"
    for j, h in enumerate(headers):
        table.rows[0].cells[j].text = strip_inline_md(h)
    for i, row in enumerate(body, start=1):
        for j, cell in enumerate(row):
            if j < len(table.rows[i].cells):
                table.rows[i].cells[j].text = strip_inline_md(cell)


def md_to_docx(md_path: Path, docx_path: Path) -> None:
    text = md_path.read_text(encoding="utf-8")
    lines = text.splitlines()

    doc = Document()
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Calibri"
    font.size = Pt(11)

    i = 0
    in_skip_header = True
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if in_skip_header and stripped.startswith("# CHAPTER"):
            in_skip_header = False
            doc.add_heading(strip_inline_md(stripped.lstrip("# ")), 0)
            i += 1
            continue

        if in_skip_header:
            i += 1
            continue

        if stripped == "---":
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        # Markdown table block
        if stripped.startswith("|") and "|" in stripped[1:]:
            block = []
            j = i
            while j < len(lines) and lines[j].strip().startswith("|"):
                block.append(lines[j])
                j += 1
            add_table_from_markdown(doc, block)
            i = j
            continue

        if stripped.startswith("## "):
            doc.add_heading(strip_inline_md(stripped[3:]), level=1)
            i += 1
            continue

        if stripped.startswith("### "):
            doc.add_heading(strip_inline_md(stripped[4:]), level=2)
            i += 1
            continue

        if stripped.startswith("- "):
            p = doc.add_paragraph(strip_inline_md(stripped[2:]), style="List Bullet")
            i += 1
            continue

        if stripped.startswith("*") and stripped.endswith("*") and not stripped.startswith("**"):
            p = doc.add_paragraph(strip_inline_md(stripped.strip("*")))
            p.runs[0].italic = True
            i += 1
            continue

        # Ordinary paragraph (skip file meta lines about pandoc at top after title)
        if "Word-friendly" in stripped or stripped.startswith("`pandoc"):
            i += 1
            continue

        doc.add_paragraph(strip_inline_md(stripped))
        i += 1

    # Center figure placeholder note at end
    doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(
        "Replace Figure 4.1–4.4 captions with images in Word: Insert → Pictures → This Device."
    )
    r.italic = True
    r.font.size = Pt(10)

    doc.save(docx_path)


def main():
    base = Path(__file__).resolve().parent
    md = base / "CHAPTER_4_IMPLEMENTATION.md"
    docx = base / "CHAPTER_4_IMPLEMENTATION.docx"
    if not md.exists():
        raise SystemExit(f"Missing: {md}")
    md_to_docx(md, docx)
    print(f"Wrote: {docx}")


if __name__ == "__main__":
    main()
