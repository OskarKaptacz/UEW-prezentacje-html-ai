# Instrukcje dla agentów AI (Codex, Cursor, Gemini, Copilot, Claude)

Wszystkie szczegółowe zasady wizualne i techniczne tworzenia prezentacji HTML znajdują się w pliku [`WYTYCZNE.md`](WYTYCZNE.md). **Przeczytaj go w całości przed wygenerowaniem lub edycją jakiejkolwiek prezentacji.**

## Zasady nadrzędne
1. **Korzystaj z gotowego silnika `engine/uew-slides.css` + `engine/uew-slides.js` (wzorzec: [`szablon.html`](szablon.html), katalog klocków v3: [`katalog.html`](katalog.html)).** Nie przepisuj silnika animacji, przejść *wipe*, skalowania ani `@media print` od zera — twórz lekki plik HTML z samymi slajdami `<section class="slide">`, blokiem `DATA` i wywołaniami `UEWSlides.lineChart(...)`, `UEWSlides.barChart(...)` oraz `UEWSlides.init(...)`. Na koniec sklej w jeden plik skryptem `python3 scripts/zbuduj-jeden-plik.py <src.html> <out.html>` (dodaj `--embed-fonts` dla pełnego offline Poppinsa na pendrive).
2. **Używaj gotowych komponentów akademickich v3:** `.cover`, `.cover.dark`, `.section`, `.row.r2/.r3/.r4`, `.box`, `.band`, `.stat` (`.hl`/`.warm`), `.vs`/`.vs-col`, `.ptbl`/`.ptbl.compact`, `.matrix2x2` (`.mcell.c-brand/.c-accent/.c-green/.c-violet/.c-sky`), `.def-box`, `.quote`, `.formula` (`.frac`/`.vars`), `.code-box`, `.agenda` (`.done`/`.now`), `.steps`, `.bib`, `.media-split`/`.media-full`/`.media-placeholder`, `.facts`, `.timeline`, `.notice`, `.chart-grid`.
3. **Stała scena `1600×900`** skalowana przez `transform: scale(var(--scale))` w `.viewport`. Zero ucinania treści i nachodzenia na nagłówek lub stopkę.
4. **Paleta i typografia UEW** z `WYTYCZNE.md`: `#192878`, `#FAAF0F`, `#b47a00`, `#323232`, `#62666f`, `#e2e3e8`, dodatkowe `#73BE78`, `#643C82`, `#AFE1FA`, `#B4B4B4`; krój **Poppins** (`assets/fonts/*.woff2`, `tabular-nums` dla liczb).
5. **Ochrona znaku, prawa autorskie i brak zmyślania:**
   - **Nigdy** nie animuj logo uczelni ani nie commituj w publicznym repo plików logo/patternu UEW ani slajdów wykładowców (lokalne testy trzymaj wyłącznie w ignorowanym `wyniki-testow/`). Dla lokalnego brandingu UEW uruchom `python3 scripts/podlacz-logo-uew.py` (rozpakuje `~/Downloads/UEW.zip` pobrane w przeglądarce; nigdy nie omijaj zabezpieczeń Cloudflare skryptami).
   - **Nigdy** nie wymyślaj liczb, statystyk ani źródeł. Brakujące dane oznacz jako `[DO UZUPEŁNIENIA]`.
6. **Tryb Odświeżacza (PDF / PPTX → styl UEW):** zachowaj 100% merytoryki, proste diagramy przerysuj jako inline SVG (`.media-split` + `.frag`), dla zdjęć wstaw `.media-placeholder`, poprawione literówki wypisz w podsumowaniu, nie dodawaj meta-komentarzy o szablonie w stopkach (`data-cue`).
7. **Kompletna obsługa pokazu i PDF:**
   - Notatki mówcy w `<aside class="speaker">` (pod klawiszem `N` i w osobnym oknie prezentera `P` ze stoperem).
   - Nawigacja: `→`/`←`, `PageDown`/`PageUp`, `Spacja`, `G` (spis slajdów), `P` (okno prezentera), `N` (notatki), `F` (fullscreen), `R` (powtórz animację), kliknięcie, gesty swipe na tablecie, dyskretny pasek `.dock`, `#numer` (`hashchange`).
   - Eksport PDF: `@media print` (`@page { size: 1600px 900px; margin: 0 }`) + `beforeprint`.
8. **Automatyczna weryfikacja przed oddaniem:** uruchom `python3 scripts/sprawdz-prezentacje.py <plik.html> --png-dir wyniki-testow/podglad` (sprawdza składnię JS, brak błędów runtime i przepełnień w Chrome, liczbę stron PDF i generuje zrzuty PNG do szybkiej kontroli wzrokowej) oraz przejrzyj punkty z sekcji 8 w `WYTYCZNE.md`.
