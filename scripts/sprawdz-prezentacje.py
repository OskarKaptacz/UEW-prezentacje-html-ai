#!/usr/bin/env python3
"""Automatyczny audyt prezentacji HTML UEW (bez Playwrighta / zewnętrznych pakietów).

Sprawdza:
  1. Strukturę HTML: slajdy, atrybuty data-title/data-part/data-crumb, notatki mówcy,
     duplikaty style="...", liczbę [DO UZUPEŁNIENIA], brak zewnętrznych linków po sklejeniu.
  2. Składnię każdego bloku <script> (jeśli dostępny jest `node`).
  3. Uruchomienie w headless Chrome (jeśli dostępny): błędy JS w runtime, obecność UI silnika,
     wykrywanie przepełnień i kolizji ze stopką na wszystkich slajdach.
  4. Eksport PDF (1600×900) i opcjonalnie konwersję stron na PNG (`--png-dir`).

Użycie:
  python3 scripts/sprawdz-prezentacje.py index.html
  python3 scripts/sprawdz-prezentacje.py moja.html --png-dir wyniki-testow/podglad
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

CHROME_CANDIDATES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    shutil.which("google-chrome"),
    shutil.which("chromium"),
    shutil.which("chromium-browser"),
]

AUDIT_SCRIPT = r"""
<script id="__uew_audit">
(function () {
  const errors = [];
  window.addEventListener('error', e => errors.push(e.message || String(e.error || 'JS error')));
  window.addEventListener('unhandledrejection', e => errors.push('Promise: ' + String(e.reason)));
  const runAudit = () => {
    setTimeout(() => {
      try {
        const auditStyle = document.createElement('style');
        auditStyle.textContent = '.slide [data-a], .slide .frag { opacity: 1 !important; transform: none !important; animation: none !important; }';
        document.head.appendChild(auditStyle);
        window.dispatchEvent(new Event('beforeprint'));
        const stage = document.getElementById('stage');
        const slides = [...document.querySelectorAll('.slide')];
        const stageRect = stage ? stage.getBoundingClientRect() : null;
        const scale = stage ? (parseFloat(getComputedStyle(stage).getPropertyValue('--scale')) || 1) : 1;
        const issues = [];
        const slideSummary = [];

        slides.forEach((s, idx) => {
          const prevVis = s.style.visibility;
          const prevOp = s.style.opacity;
          const prevPos = s.style.position;
          s.style.visibility = 'visible';
          s.style.opacity = '1';
          const sRect = s.getBoundingClientRect();
          const foot = s.querySelector('.foot');
          const fRect = foot ? foot.getBoundingClientRect() : null;
          const content = s.querySelector('.content');
          const slideIssues = [];

          if (content && content.scrollHeight > content.clientHeight + 4) {
            slideIssues.push(`przepełnienie .content (+${Math.round(content.scrollHeight - content.clientHeight)}px)`);
          }
          s.querySelectorAll('.box, .vs-col, .mcell, .def-box, .code-box').forEach(el => {
            if (el.scrollHeight > el.clientHeight + 4) {
              slideIssues.push(`przepełnienie .${el.classList[0]} (+${Math.round(el.scrollHeight - el.clientHeight)}px)`);
            }
          });
          if (content && fRect && sRect.height > 0) {
            const cRect = content.getBoundingClientRect();
            const gapPx = (fRect.top - cRect.bottom) / (scale || 1);
            if (gapPx < -4) {
              slideIssues.push(`kolizja .content ze stopką (${Math.round(-gapPx)}px)`);
            }
          }
          slideSummary.push({
            nr: idx + 1,
            title: s.dataset.title || '',
            hasNotes: !!s.querySelector('aside.speaker'),
            issues: slideIssues
          });
          if (slideIssues.length) {
            issues.push({ slide: idx + 1, title: s.dataset.title || '', issues: slideIssues });
          }
          s.style.visibility = prevVis;
          s.style.opacity = prevOp;
          s.style.position = prevPos;
        });

        const payload = {
          slides: slides.length,
          hasDock: !!document.getElementById('uew-dock'),
          hasOverview: !!document.getElementById('uew-overview'),
          hasNotesPanel: !!document.getElementById('uew-notes'),
          hasProgress: !!document.getElementById('uew-progress'),
          errors,
          issues,
          slideSummary
        };
        const out = document.createElement('script');
        out.type = 'application/json';
        out.id = '__uew_audit_result';
        out.textContent = JSON.stringify(payload);
        document.body.appendChild(out);
      } catch (err) {
        const out = document.createElement('script');
        out.type = 'application/json';
        out.id = '__uew_audit_result';
        out.textContent = JSON.stringify({ errors: ['Audit exception: ' + String(err)], issues: [] });
        document.body.appendChild(out);
      }
    }, 120);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAudit, { once: true });
  } else {
    runAudit();
  }
})();
</script>
"""


def find_chrome() -> str | None:
    for c in CHROME_CANDIDATES:
        if c and Path(c).exists():
            return c
    return None


def count_pdf_pages(pdf_path: Path) -> int:
    data = pdf_path.read_bytes()
    return len(re.findall(rb"/Type\s*/Page\b", data))


def static_checks(html_path: Path) -> tuple[list[str], list[str], dict]:
    raw_text = html_path.read_text(encoding="utf-8")
    text = re.sub(r"<!--.*?-->", "", raw_text, flags=re.S)
    fails: list[str] = []
    warns: list[str] = []

    slides = re.findall(r'<section\b[^>]*class="[^"]*\bslide\b[^"]*"[^>]*>', text)
    speakers = re.findall(r'<aside\b[^>]*class="[^"]*\bspeaker\b[^"]*"', text)
    todos = re.findall(r"\[DO UZUPEŁNIENIA[^\]]*\]", text)
    dup_style = re.findall(r'<[^>]+\bstyle="[^"]*"[^>]+\bstyle="[^"]*"', text)
    ext_engine = re.findall(r'(?:href|src)="engine/uew-slides\.(?:css|js)"', text)
    google_fonts = re.findall(r"fonts\.googleapis\.com", text)
    kpi_span_trap = re.findall(r"\.kpi\s+span\s*\{", text)

    if not slides:
        fails.append("Brak slajdów <section class=\"slide\">.")
    if len(speakers) < len(slides):
        warns.append(f"Notatki mówcy <aside class=\"speaker\"> obecne na {len(speakers)}/{len(slides)} slajdach.")
    for i, tag in enumerate(slides, 1):
        for attr in ("data-title", "data-part"):
            if f"{attr}=" not in tag:
                warns.append(f"Slajd {i}: brak atrybutu {attr}.")
    if dup_style:
        fails.append(f"Wykryto zduplikowany atrybut style= na jednym tagu ({len(dup_style)}×) — przeglądarka ignoruje drugi!")
    if google_fonts:
        warns.append("Wykryto link do fonts.googleapis.com — sandbox Microsoft 365 Copilot blokuje go przez CSP.")
    if kpi_span_trap:
        warns.append("Wykryto selektor `.kpi span {` — może łamać zagnieżdżone <span data-v>.")

    # Walidacja składni inline <script> przez Node
    node = shutil.which("node")
    js_blocks = re.findall(r"<script(?:\s+[^>]*)?>(.*?)</script>", text, flags=re.S)
    js_checked = 0
    if node:
        for idx, code in enumerate(js_blocks, 1):
            if not code.strip():
                continue
            with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
                tf.write(code)
                tmp = Path(tf.name)
            try:
                res = subprocess.run([node, "--check", str(tmp)], capture_output=True, text=True)
                js_checked += 1
                if res.returncode != 0:
                    fails.append(f"Błąd składni JS w bloku <script> #{idx}: {res.stderr.strip()}")
            finally:
                tmp.unlink(missing_ok=True)

    meta = {
        "slides": len(slides),
        "speakers": len(speakers),
        "todos": len(todos),
        "standalone": len(ext_engine) == 0,
        "size_kb": round(html_path.stat().st_size / 1024, 1),
        "lines": len(raw_text.splitlines()),
        "js_checked": js_checked,
    }
    return fails, warns, meta


def chrome_checks(html_path: Path, png_dir: Path | None) -> tuple[list[str], list[str], dict]:
    chrome = find_chrome()
    if not chrome:
        return [], ["Brak Chrome/Chromium w systemie — pominięto audyt przeglądarkowy i PDF."], {}

    fails: list[str] = []
    warns: list[str] = []
    info: dict = {}

    abs_path = html_path.resolve()
    raw = abs_path.read_text(encoding="utf-8")
    base_tag = f'<base href="{abs_path.parent.as_uri()}/">'
    injected = raw.replace("<head>", f"<head>\n{base_tag}", 1)
    if "</body>" in injected:
        head_part, tail_part = injected.rsplit("</body>", 1)
        injected = f"{head_part}{AUDIT_SCRIPT}\n</body>{tail_part}"
    else:
        injected += AUDIT_SCRIPT

    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        audit_html = td_path / "audit.html"
        audit_html.write_text(injected, encoding="utf-8")

        # 1. Runtime DOM + detekcja błędów JS i przepełnień
        dom_res = subprocess.run(
            [
                chrome,
                "--headless=new",
                "--disable-gpu",
                "--window-size=1600,900",
                "--virtual-time-budget=2500",
                "--dump-dom",
                audit_html.as_uri(),
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        m = re.search(
            r'<script[^>]*id="__uew_audit_result"[^>]*>(.*?)</script>',
            dom_res.stdout,
            flags=re.S,
        )
        if not m:
            warns.append("Nie udało się odczytać wyniku audytu DOM z Chrome.")
        else:
            payload = json.loads(m.group(1))
            info["runtime"] = payload
            for err in payload.get("errors", []):
                fails.append(f"Błąd JS w przeglądarce: {err}")
            if not payload.get("hasDock") or not payload.get("hasOverview"):
                warns.append("Silnik UEWSlides nie wstrzyknął pełnego UI (.dock / .overview) — sprawdź UEWSlides.init().")
            for item in payload.get("issues", []):
                joined = "; ".join(item["issues"])
                fails.append(f"Slajd {item['slide']} ({item['title']}): {joined}")

        # 2. Eksport PDF (1600×900)
        pdf_out = (png_dir / f"{abs_path.stem}.pdf") if png_dir else (td_path / "out.pdf")
        if png_dir:
            png_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                chrome,
                "--headless=new",
                "--disable-gpu",
                "--no-pdf-header-footer",
                f"--print-to-pdf={pdf_out}",
                abs_path.as_uri(),
            ],
            capture_output=True,
            text=True,
            timeout=30,
            check=True,
        )
        pages = count_pdf_pages(pdf_out)
        info["pdf_pages"] = pages
        expected = info.get("runtime", {}).get("slides")
        if expected and pages != expected:
            fails.append(f"PDF ma {pages} stron, a prezentacja ma {expected} slajdów!")

        if png_dir:
            pdftoppm = shutil.which("pdftoppm")
            if pdftoppm:
                for old in png_dir.glob("slajd-*.png"):
                    old.unlink()
                subprocess.run(
                    [pdftoppm, "-png", "-r", "120", str(pdf_out), str(png_dir / "slajd")],
                    check=True,
                    capture_output=True,
                )
                info["png_count"] = len(list(png_dir.glob("slajd-*.png")))
            else:
                warns.append("Brak `pdftoppm` — zapisano PDF, pominięto konwersję do PNG.")

    return fails, warns, info


def main() -> None:
    p = argparse.ArgumentParser(description="Automatyczny audyt prezentacji HTML UEW.")
    p.add_argument("html", help="Ścieżka do pliku HTML prezentacji")
    p.add_argument("--png-dir", help="Katalog na wygenerowany PDF i zrzuty PNG slajdów")
    p.add_argument("--no-chrome", action="store_true", help="Tylko testy statyczne i składnia JS")
    args = p.parse_args()

    html_path = Path(args.html)
    if not html_path.exists():
        raise SystemExit(f"Nie znaleziono pliku: {html_path}")

    fails, warns, meta = static_checks(html_path)
    c_info: dict = {}
    if not args.no_chrome:
        c_fails, c_warns, c_info = chrome_checks(html_path, Path(args.png_dir) if args.png_dir else None)
        fails.extend(c_fails)
        warns.extend(c_warns)

    mode = "samowystarczalny" if meta["standalone"] else "lekki (engine/)"
    print(f"=== Audyt: {html_path} ===")
    print(f"Plik: {meta['lines']} linii, {meta['size_kb']} KB ({mode})")
    print(f"Slajdy: {meta['slides']} | Notatki mówcy: {meta['speakers']} | [DO UZUPEŁNIENIA]: {meta['todos']} | Bloki JS OK: {meta['js_checked']}")
    if "pdf_pages" in c_info:
        extra = f", PNG: {c_info['png_count']} w {args.png_dir}" if "png_count" in c_info else ""
        print(f"PDF: {c_info['pdf_pages']} stron 1600×900{extra}")

    if warns:
        print("\nOstrzeżenia:")
        for w in warns:
            print(f"  [WARN] {w}")
    if fails:
        print("\nBłędy:")
        for f in fails:
            print(f"  [FAIL] {f}")
        sys.exit(1)

    print("\nWYNIK: OK (brak błędów składni, runtime, przepełnień ani rozbieżności PDF)")


if __name__ == "__main__":
    main()
