# Instrukcje dla agentów AI (Codex, Cursor, Gemini, Copilot, Claude)

Wszystkie szczegółowe zasady wizualne i techniczne tworzenia prezentacji HTML znajdują się w pliku [`WYTYCZNE.md`](WYTYCZNE.md). **Przeczytaj go w całości przed wygenerowaniem lub edycją jakiejkolwiek prezentacji.**

## Zasady nadrzędne
1. **Korzystaj z gotowego silnika `engine/uew-slides.css` + `engine/uew-slides.js` (wzorzec: `index.html`).** Nie przepisuj silnika animacji, przejść *wipe*, skalowania ani `@media print` od zera — twórz lekki plik HTML z samymi slajdami `<section class="slide">`, obiektem `DATA`, wywołaniem `UEWSlides.lineChart(...)` i `UEWSlides.init(...)`. (Jedynie gdy użytkownik wyraźnie poprosi o pojedynczy plik bez folderu `engine/`, wygeneruj pełny standalone HTML.)
2. **Stała scena `1600×900`** skalowana przez `transform: scale(var(--scale))` w `.viewport`. Zero ucinania treści i nachodzenia na nagłówek lub stopkę.
3. **Paleta i typografia UEW** z `WYTYCZNE.md`: `#192878`, `#FAAF0F`, `#323232`, `#62666f`, `#e2e3e8`, dodatkowe `#73BE78`, `#643C82`, `#AFE1FA`, `#B4B4B4`; krój **Poppins** (`tabular-nums` dla liczb).
4. **Ochrona znaku i brak zmyślania:**
   - **Nigdy** nie animuj logo uczelni ani nie umieszczaj w publicznym repo plików graficznych logo/patternu UEW. Jeśli użytkownik chce oficjalne logo lokalnie, sprawdź `assets/uew-logo.svg` — gdy go brak, uruchom `python3 scripts/podlacz-logo-uew.py` (rozpakuje `~/Downloads/UEW.zip` lub poda link do pobrania w przeglądarce; nigdy nie omijaj zabezpieczeń Cloudflare skryptami).
   - **Nigdy** nie wymyślaj liczb, statystyk ani źródeł. Brakujące dane oznacz jako `[DO UZUPEŁNIENIA]`.
5. **Jedno źródło prawdy w JS:** liczby na wykresach SVG, tablicach i w tabelach generuj z jednego obiektu/tablicy danych.
6. **Kompletna obsługa pokazu i PDF:**
   - Notatki mówcy w `<aside class="speaker">` (widoczne pod klawiszem `N` i gotowe dla pilota).
   - Nawigacja: `→`/`←`, `PageDown`/`PageUp`, `Spacja`, `F` (fullscreen), `N` (notatki), `R` (powtórz animację), kliknięcie, `#numer` (`hashchange`).
   - Eksport PDF: `@media print` (`@page { size: 1600px 900px; margin: 0 }`) + `beforeprint` ustawiający wszystkie slajdy i wykresy w stanie końcowym.
   - Dostępność: `@media (prefers-reduced-motion: reduce)`.
7. **Weryfikacja przed oddaniem:** sprawdź wszystkie punkty z sekcji 8 w `WYTYCZNE.md`.
