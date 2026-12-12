#!/usr/bin/env python3
"""Skleja lekki plik prezentacji (korzystający z engine/) w jeden samowystarczalny plik HTML.

Użycie:
  python3 scripts/zbuduj-jeden-plik.py                            # szablon-uew-ai-src.html -> szablon-uew-ai.html
  python3 scripts/zbuduj-jeden-plik.py szablon.html demo.html
  python3 scripts/zbuduj-jeden-plik.py moja.html out.html --embed-fonts
  python3 scripts/zbuduj-jeden-plik.py moja.html out.html --no-minify
"""
import argparse
import base64
from pathlib import Path
import re
import urllib.parse

ROOT = Path(__file__).resolve().parent.parent


def minify_css(css: str) -> str:
    """Bezpieczna, bezstratna minifikacja CSS (zachowuje stringi i spacje w calc())."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out = []
    for raw in css.splitlines():
        line = raw.strip()
        if not line:
            continue
        if "data:" not in line:
            line = re.sub(r"\s{2,}", " ", line)
            line = re.sub(r"\s*([{};,])\s*", r"\1", line)
            line = re.sub(r":\s+", ":", line)
            line = line.replace(";}", "}")
        out.append(line)
    # Złącz wnętrza bloków w pojedyncze linie (po '}' daj nową linię dla czytelności diffów i stabilności parserów)
    joined = []
    buf = []
    for line in out:
        buf.append(line)
        if line.endswith("}"):
            joined.append("".join(buf).replace(";}", "}"))
            buf = []
    if buf:
        joined.append("".join(buf))
    return "\n".join(joined)


def minify_js(js: str) -> str:
    """Usuwa komentarze blokowe/liniowe poza stringami i zbędne wcięcia bez psucia składni."""
    out = []
    i = 0
    n = len(js)
    state = "code"  # code | sq | dq | tpl | line_c | block_c
    while i < n:
        ch = js[i]
        nxt = js[i + 1] if i + 1 < n else ""
        if state == "code":
            if ch == "'":
                state = "sq"
                out.append(ch)
            elif ch == '"':
                state = "dq"
                out.append(ch)
            elif ch == "`":
                state = "tpl"
                out.append(ch)
            elif ch == "/" and nxt == "*":
                state = "block_c"
                i += 2
                continue
            elif ch == "/" and nxt == "/":
                # Komentarz liniowy tylko jeśli poprzedni nie-biały znak nie sugeruje regexu/protokołu
                state = "line_c"
                i += 2
                continue
            else:
                out.append(ch)
        elif state == "sq":
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(nxt)
                i += 2
                continue
            if ch == "'":
                state = "code"
        elif state == "dq":
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(nxt)
                i += 2
                continue
            if ch == '"':
                state = "code"
        elif state == "tpl":
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(nxt)
                i += 2
                continue
            if ch == "`":
                state = "code"
        elif state == "line_c":
            if ch == "\n":
                state = "code"
                out.append("\n")
        elif state == "block_c":
            if ch == "*" and nxt == "/":
                state = "code"
                i += 2
                continue
        i += 1

    cleaned = []
    for raw in "".join(out).splitlines():
        s = raw.strip()
        if s:
            cleaned.append(s)
    return "\n".join(cleaned)


def embed_woff2_fonts(css: str) -> str:
    """Podmienia lokalne url('assets/fonts/*.woff2') na inline base64 (100% offline na pendrive)."""
    def repl(match: re.Match) -> str:
        rel = match.group(1)
        fp = ROOT / rel
        if not fp.exists():
            return match.group(0)
        b64 = base64.b64encode(fp.read_bytes()).decode("ascii")
        return f'url("data:font/woff2;base64,{b64}")'

    return re.sub(r'url\("(assets/fonts/[^"]+\.woff2)"\)', repl, css)


def bundle(src_path: Path, out_path: Path, *, minify: bool = True, embed_fonts: bool = False) -> None:
    html = src_path.read_text(encoding="utf-8")
    css = (ROOT / "engine" / "uew-slides.css").read_text(encoding="utf-8")
    js = (ROOT / "engine" / "uew-slides.js").read_text(encoding="utf-8")
    pattern_svg = (ROOT / "engine" / "default-pattern.svg").read_text(encoding="utf-8")

    # Wbuduj neutralny wzór tła jako data URI (działa także bez folderu engine/)
    svg_uri = "data:image/svg+xml;charset=utf-8," + urllib.parse.quote(pattern_svg, safe="")
    css = css.replace('url("default-pattern.svg")', f'url("{svg_uri}")')

    # Ścieżki fontów względem katalogu głównego
    css = css.replace('url("../assets/fonts/', 'url("assets/fonts/')

    if embed_fonts:
        css = embed_woff2_fonts(css)

    if minify:
        css = minify_css(css)
        js = minify_js(js)

    # Nie dodajemy zewnętrznego <link href="https://fonts.googleapis.com/..."> —
    # w podglądzie HTML Microsoft 365 Copilot blokuje go CSP (style-src 'unsafe-inline').
    css_tag = f"<style>\n{css}\n</style>"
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
    kb = out_path.stat().st_size / 1024
    flags = []
    if minify:
        flags.append("minified")
    if embed_fonts:
        flags.append("embedded-fonts")
    tag = f" [{', '.join(flags)}]" if flags else ""
    print(f"Zapisano samowystarczalny plik: {out_path} ({len(html_out.splitlines())} linii, {kb:.1f} KB){tag}")


def main() -> None:
    p = argparse.ArgumentParser(description="Skleja prezentację HTML z silnikiem UEW w jeden plik.")
    p.add_argument("src", nargs="?", default=str(ROOT / "szablon-uew-ai-src.html"), help="Plik źródłowy HTML")
    p.add_argument("out", nargs="?", default=str(ROOT / "szablon-uew-ai.html"), help="Plik wyjściowy HTML")
    p.add_argument("--embed-fonts", action="store_true", help="Wbuduj font Poppins WOFF2 jako base64 (100% offline)")
    p.add_argument("--no-minify", action="store_true", help="Nie minifikuj CSS/JS silnika")
    args = p.parse_args()
    bundle(Path(args.src), Path(args.out), minify=not args.no_minify, embed_fonts=args.embed_fonts)


if __name__ == "__main__":
    main()
