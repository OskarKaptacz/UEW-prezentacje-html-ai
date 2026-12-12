# GitHub Copilot Instructions — UEW Prezentacje HTML

Przy tworzeniu lub edycji prezentacji HTML w tym repozytorium **zawsze stosuj pełną specyfikację z `WYTYCZNE.md`**.

## Najważniejsze wymagania
- **Format domyślny (zalecany):** lekki plik `.html` podpinający gotowy silnik `<link rel="stylesheet" href="engine/uew-slides.css">` oraz `<script src="engine/uew-slides.js"></script>` (zobacz wzorzec [`szablon.html`](../szablon.html)). Nie pisz od zera CSS-ów sceny, *wipe*, nawigacji ani `@media print` — używaj gotowych klas silnika v3 (`.cover`, `.cover.dark`, `.section`, `.row.r2/.r3/.r4`, `.box`, `.band`, `.stat`, `.stat.hl`, `.ptbl`, `.ptbl.compact`, `.vs`, `.matrix2x2`, `.agenda`, `.bib`, `.def-box`, `.quote`, `.formula`, `.code-box`, `.media-split`, `.media-full`, `.steps`, `.timeline`, `.notice`, `.chart-grid`) oraz `UEWSlides.lineChart(...)`, `UEWSlides.barChart(...)` i `UEWSlides.init(...)`. (Tylko jeśli użytkownik prosi o pojedynczy plik bez folderu `engine/`, wygeneruj pełny standalone HTML.)
- **Scena:** stały rozmiar `1600×900` wewnątrz `.viewport` (centrowanie przez `grid-template: minmax(0,1fr)/minmax(0,1fr); place-items: center` albo `position: absolute; left: 50%; top: 50%; margin: -450px 0 0 -800px`), skalowany proporcjonalnie (`Math.min(innerWidth/1600, innerHeight/900)`). Pilnuj, aby treść mieściła się bezpiecznie między `top: 186px` a `bottom: 100px`, marginesy boczne `72px`.
- **Kolorystyka, głębia i typografia (UEW):** `--brand: #192878`, `--accent: #FAAF0F`, `--accent-ink: #b47a00`, `--paper: #ffffff`, `--ink: #323232`, `--muted: #62666f`, `--rule: #e2e3e8`, dodatkowe `--green: #73BE78`, `--violet: #643C82`, `--sky: #AFE1FA`, `--gray: #B4B4B4`. Font: `Poppins` (lokalny z `assets/fonts/` + fallback `Helvetica Neue, Arial, sans-serif`), `font-variant-numeric: tabular-nums`. Używaj granatowych kart-kotwic (`--brand`), delikatnych cieni (`rgba(25,40,120,.08)`) i subtelnego dryfującego wzoru w tle.
- **Logo:** nie commituj plików logo/patternu UEW do publicznego repo (zostaw neutralny placeholder i komentarz dla lokalnego `assets/uew-logo.svg` z https://uew.pl/materialy-do-pobrania/). Nigdy nie animuj samego logo.
- **Dane i wykresy:** trzymaj dane liczbowe w jednym miejscu w `<script>` i generuj z nich inline SVG (z gradientem pod krzywą, adnotacjami i pulsującym punktem kluczowym) oraz tabele. Nie zmyślaj danych — braki oznacz jako `[DO UZUPEŁNIENIA]`.
- **Interakcja i animacje:**
  - 2 rodzaje przejść: miękki najazd kamery w ramach tej samej części (`data-part`), skośna plansza przejścia (*wipe*, `skewX(-14deg)`) przy zmianie części.
  - Ożywione tytuły (`data-words` + animowana żółta kreska + zakreślacz `em`), kroki na kliknięcie (`.frag` + `data-krok`), czyszczenie timerów/RAF przy zmianie slajdu.
  - Przy cofaniu (`←`) cofaj o cały slajd i pokazuj stan końcowy.
  - Skróty: `→`/`←`/`Spacja`/`PageDown`/`PageUp`/`Home`/`End`/`F`/`N`/`R` (bez blokowania `Cmd/Ctrl`) + `hashchange` (`#1`, `#2`, …).
- **Pułapki CSS:** nie używaj `.kpi span { display: block }` (użyj `.kpi > span`), uważaj na `display: flex` obok tekstu i `<span>` (zjada spacje).
- **Notatki mówcy:** na każdym slajdzie dodaj `<aside class="speaker">` z szacowanym czasem (np. `ok. 40 s`) i oznaczeniami kroków `[klik 1]`, `[klik 2]`.
- **Eksport do PDF:** obowiązkowy blok `@media print` (`@page { size: 1600px 900px; margin: 0 }`, `print-color-adjust: exact`, stan końcowy wszystkich animacji) oraz handler `beforeprint`.
- **Język:** polski zapis liczb (przecinek dziesiętny), krótkie komunikaty na slajdach (bez ścian tekstu), bez błędów w konsoli.
