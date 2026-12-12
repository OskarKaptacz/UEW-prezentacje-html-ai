#!/usr/bin/env python3
"""Skleja lekki plik prezentacji (korzystający z engine/) w jeden samowystarczalny plik HTML.

Użycie:
  python3 scripts/zbuduj-jeden-plik.py                  # szablon.html -> index.html
  python3 scripts/zbuduj-jeden-plik.py moja.html out.html
"""
from pathlib import Path
import re
import sys
import urllib.parse

ROOT = Path(__file__).resolve().parent.parent


def bundle(src_path: Path, out_path: Path) -> None:
    html = src_path.read_text(encoding="utf-8")
    css = (ROOT / "engine" / "uew-slides.css").read_text(encoding="utf-8")
    js = (ROOT / "engine" / "uew-slides.js").read_text(encoding="utf-8")
    pattern_svg = (ROOT / "engine" / "default-pattern.svg").read_text(encoding="utf-8")

    # Wbuduj neutralny wzór tła jako data URI (działa także bez folderu engine/)
    svg_uri = "data:image/svg+xml;charset=utf-8," + urllib.parse.quote(pattern_svg, safe="")
    css = css.replace('url("default-pattern.svg")', f'url("{svg_uri}")')

    # Ścieżki fontów względem katalogu głównego (plus Google Fonts fallback poniżej)
    css = css.replace('url("../assets/fonts/', 'url("assets/fonts/')

    # Dodaj Google Fonts jako fallback, gdy ktoś otworzy sam pojedynczy plik bez assets/fonts/
    google_font_link = (
        '<link rel="stylesheet" '
        'href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap">\n'
    )

    css_tag = f"{google_font_link}<style>\n{css}\n</style>"
    js_tag = f"<script>\n{js}\n</script>"

    html_out, n_css = re.subn(
        r'<link\s+rel="stylesheet"\s+href="engine/uew-slides\.css"\s*/?>',
        lambda _: css_tag,
        html,
        count=1,
    )
    html_out, n_js = re.subn(
        r'<script\s+src="engine/uew-slides\.js"\s*></script>',
        lambda _: js_tag,
        html_out,
        count=1,
    )

    if n_css != 1 or n_js != 1:
        raise SystemExit(
            f"Nie znaleziono tagów silnika w {src_path} (css={n_css}, js={n_js})."
        )

    out_path.write_text(html_out, encoding="utf-8")
    print(f"Zapisano samowystarczalny plik: {out_path} ({len(html_out.splitlines())} linii)")


if __name__ == "__main__":
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "szablon.html"
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "index.html"
    bundle(src, out)
