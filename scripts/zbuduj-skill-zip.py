#!/usr/bin/env python3
"""Buduje gotową paczkę skilla `.zip` dla Microsoft 365 Copilot (Plugins -> Add -> Upload)
oraz Claude (Settings -> Skills).

Struktura wynikowego archiwum (wymagana przez standard Agent Skills):
  uew-prezentacja-html-skill.zip
  ├── SKILL.md
  └── assets/
      └── szablon-uew-ai.html

Użycie:
  python3 scripts/zbuduj-skill-zip.py
"""
from __future__ import annotations
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_HTML = ROOT / "szablon-uew-ai.html"
OUT_ZIP = ROOT / "uew-prezentacja-html-skill.zip"

SKILL_MD = """---
name: uew-prezentacja-html
description: Tworzy i odświeża (z PDF/PPTX) interaktywne prezentacje HTML w stylu identyfikacji wizualnej UEW (1600x900, animacje, wykresy SVG z DATA, spis slajdów G, okno prezentera P, notatki mówcy i eksport PDF) na bazie dołączonego szablonu assets/szablon-uew-ai.html.
---

# Prezentacje HTML w stylu UEW (silnik v3.1)

Używaj tego skilla zawsze, gdy użytkownik prosi o przygotowanie prezentacji HTML (z notatek, tematu, danych) albo o **odświeżenie istniejącej prezentacji PDF / PPTX** do nowoczesnego, animowanego formatu HTML w stylu UEW.

## Krok 1: Odczytaj dołączony szablon bazowy
W tej paczce skilla znajduje się gotowy, neutralny, samowystarczalny szablon:
- **`assets/szablon-uew-ai.html`**

Zawiera on:
- kompletny silnik wizualny i animacji `UEWSlides` v3.1 (`<style>` + pierwszy blok `<script>`),
- dokumentację techniczną i ściągawkę 14 komponentów akademickich v3 w komentarzu HTML na górze pliku,
- jednoznaczne znaczniki cięcia dla skryptów Pythona:
  - `<!-- === UEW:SLIDES:START === -->` … `<!-- === UEW:SLIDES:END === -->`
  - `/* === UEW:DATA:START === */` … `/* === UEW:DATA:END === */`

## Krok 2: Zbuduj wynikowy plik HTML (przez Python / Code Interpreter)
**KRYTYCZNA ZASADA TECHNICZNA:**
- **NIE zmieniaj, NIE upraszczaj i NIE przepisuj** sekcji `<style>` ani pierwszego bloku `<script>` (silnik `UEWSlides`).
- Wczytaj `assets/szablon-uew-ai.html` w Pythonie, skopiuj go w 100% bez zmian i podmień **wyłącznie**:
  1. `<title>...</title>`,
  2. zawartość między `<!-- === UEW:SLIDES:START === -->` a `<!-- === UEW:SLIDES:END === -->`,
  3. zawartość między `/* === UEW:DATA:START === */` a `/* === UEW:DATA:END === */`.
- Zapisz gotowy plik pod czytelną nazwą (np. `Prezentacja_UEW.html`) i udostępnij go użytkownikowi do pobrania oraz w podglądzie na żywo.

## Krok 3: Zasady treści, układu i komponentów v3
1. **Bez ścian tekstu:** jedna główna teza na slajd (max ok. 60% zapełnienia). Dłuższe objaśnienia przenieś do `<aside class="speaker">`.
2. **Dobieraj zróżnicowane gotowe klasy v3** (dokładne snippety są w komentarzu na górze `assets/szablon-uew-ai.html`):
   - Okładka: `.slide.cover.dark` (lub jasna `.slide.cover`) + `.title-wrap` + `.cover-card` + `.cover-kpis` (`.stat`, `.stat.hl`).
   - Przekładnik rozdziału: `.slide.section` (ciemny granat; zmiana `data-part` odpala przejście *wipe*).
   - Plan i kroki: `ol.agenda` (`.done`, `.now`), `ol.steps` + `.frag[data-step="1"]`.
   - Karty i wnioski: `.row.r2`/`.r3`/`.r4` + `.box` + `.band`, `.facts` (`.fact`), `.timeline`, `.notice`.
   - Akademickie: `.def-box`, `blockquote.quote`, `.vs` (`.vs-col.brand` + `.vs-col.hl`), `.matrix2x2` (`.mcell.c-brand`/`.c-accent`/`.c-green`/`.c-violet`/`.c-sky`), `.formula` (`.frac`, `.vars`), `.code-box`, `table.ptbl` / `table.ptbl.compact`, `ol.bib`.
   - Wykresy SVG z jednego obiektu `DATA`: `UEWSlides.lineChart(...)` oraz `UEWSlides.barChart(...)`.
3. **Jedno źródło danych i zakaz zmyślania:** wszystkie liczby zapisz raz w `DATA` i generuj z nich wykresy/tabele. Brakujących liczb nigdy nie wymyślaj — oznaczaj je wyraźnie `[DO UZUPEŁNIENIA]`. Stosuj polskie przecinki dziesiętne (np. `3,6 h`).
4. **Notatki mówcy i stopki:** na każdym slajdzie dodaj `<aside class="speaker">` z szacowanym czasem (np. `ok. 35 s`) i krokami `[klik 1]`, `[klik 2]`. W `data-cue` pisz naturalny podpis dla sali — nigdy meta-komentarze o szablonie czy przerabianiu slajdów.
5. **Higiena HTML/CSS:** nie duplikuj atrybutu `style="..."` na jednym tagu i nie używaj żółtego `#FAAF0F` jako koloru tekstu na białym tle (używaj `var(--accent-ink)` lub `var(--brand)`).

## Krok 4: Tryb Odświeżacza (gdy użytkownik załączy PDF lub PPTX)
- Zachowaj **100% wierności merytorycznej**: wszystkie definicje, fakty, liczby, nazwiska, wzory i kod ze źródła.
- Jeśli poprawisz oczywistą literówkę ze źródła, wypisz ją na końcu w podsumowaniu.
- Proste diagramy blokowe lub sieciowe ze źródła przerysuj jako czyste inline SVG w `.media-split` (najlepiej z krokami `.frag data-step="1"`).
- Dla zdjęć lub złożonych zrzutów ekranu wstaw `.media-placeholder` z numerem slajdu źródłowego do podmiany.
- Dla bardzo długich plików (> 15 slajdów) zapytaj lub przerób wskazany zakres stron (najlepiej po 5–12 slajdów naraz).

## Krok 5: Weryfikacja i odpowiedź końcowa
Przed oddaniem zweryfikuj programowo w Pythonie, że:
- sekcja `<style>` i oryginalny skrypt `UEWSlides` są identyczne z szablonem,
- wszystkie slajdy mają `data-title`, `data-part` i `<aside class="speaker">`,
- brak zduplikowanych atrybutów `style="..."` na jednym tagu.

W odpowiedzi podaj krótko:
1. Liczbę slajdów i szacowany czas wystąpienia.
2. Listę miejsc `[DO UZUPEŁNIENIA]`, ewentualnych obrazków do podmiany i poprawionych literówek.
3. Skróty obsługi pliku: `→`/`←` (lub swipe), `G` spis slajdów, `P` okno prezentera na drugi ekran, `N` notatki, `F` pełny ekran, `Cmd/Ctrl + P` zapis zapasowego PDF (`1600×900`).
"""


def build_skill_zip() -> None:
    if not TEMPLATE_HTML.exists():
        raise SystemExit(
            f"Brak pliku {TEMPLATE_HTML}. Najpierw uruchom: python3 scripts/zbuduj-jeden-plik.py"
        )

    with zipfile.ZipFile(OUT_ZIP, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.writestr("SKILL.md", SKILL_MD.encode("utf-8"))
        zf.write(TEMPLATE_HTML, arcname="assets/szablon-uew-ai.html")

    kb = OUT_ZIP.stat().st_size / 1024
    print(f"Zapisano paczkę skilla: {OUT_ZIP} ({kb:.1f} KB)")
    with zipfile.ZipFile(OUT_ZIP, "r") as zf:
        for info in zf.infolist():
            print(f"  - {info.filename} ({info.file_size} B -> {info.compress_size} B)")


if __name__ == "__main__":
    build_skill_zip()
