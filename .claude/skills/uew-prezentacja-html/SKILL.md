---
name: uew-prezentacja-html
description: Tworzy pojedynczy, interaktywny plik HTML z prezentacją w stylu identyfikacji wizualnej UEW (1600×900, animacje, wykresy SVG z danych, notatki mówcy i eksport do PDF) na podstawie notatek, danych lub briefu użytkownika.
---

# Skill: Prezentacja HTML w stylu UEW

Używaj tego skilla zawsze, gdy użytkownik prosi o stworzenie, scalenie lub dopracowanie prezentacji HTML w tym repozytorium.

## Krok 1: Przeczytaj specyfikację i zbierz dane
1. Przeczytaj [`WYTYCZNE.md`](../../../WYTYCZNE.md) — zawiera pełną paletę, siatkę `1600×900`, zasady animacji, notatek i PDF.
2. Przejrzyj materiały dostarczone przez użytkownika (notatki `.md`, dane liczbowe, cele prezentacji, limit czasu).
3. Jeśli brakuje kluczowych danych lub liczb: **nie wymyślaj ich**. Użyj wyraźnego znacznika `[DO UZUPEŁNIENIA]` i wypisz listę braków na końcu odpowiedzi.

## Krok 2: Zaplanuj architekturę slajdów (zanim napiszesz kod)
Zaprojektuj kolejność slajdów tak, aby:
- każdy slajd miał **jedną główną tezę** i mieścił się bez ścisku w obszarze `1456×614 px` (wewnątrz sceny `1600×900`),
- układy były zróżnicowane (np. okładka, 3–4 karty, układ 2-kolumnowy z wykresem SVG po lewej i KPI po prawej, tabela danych, duża karta z celem/wnioskiem, podsumowanie),
- sekcje były pogrupowane atrybutem `data-part` (zmiana części odpala planszę przejścia *wipe*),
- tam, gdzie są liczby, zaplanować **jeden blok danych w JS** (single source of truth), z którego generują się wykresy SVG i ewentualna tabela zapasowa.

## Krok 3: Wygeneruj plik `.html` (domyślnie na gotowym silniku `engine/`)
Domyślnie buduj prezentację jako lekki, czytelny plik `.html` (~150–300 linii) oparty na gotowym silniku `engine/uew-slides.css` + `engine/uew-slides.js` (wzorzec: [`szablon.html`](../../../szablon.html)), a na koniec sklej go w jeden plik skryptem `python3 scripts/zbuduj-jeden-plik.py`. Dzięki temu wszystkie animacje (najazd kamery, skośny *wipe*, `data-words`, zakreślacz `em`, wykresy `UEWSlides.lineChart` i `UEWSlides.barChart`, pakiet komponentów akademickich v3: `.cover.dark`, `.section`, `.vs`, `.ptbl.compact`, `.matrix2x2`, `.def-box`, `.quote`, `.formula`, `.code-box`, `.agenda`, `.steps`, `.media-split`/`.media-full`, spis slajdów `G`, pasek `.dock`, notatki mówcy i eksport PDF) działają od razu bez pisania silnika od nowa. Tylko jeśli użytkownik wyraźnie poprosi o pojedynczy plik bez folderu `engine/`, wygeneruj pełny standalone HTML.

### Tryb Odświeżacza (PDF / PPTX → styl UEW)
Gdy użytkownik wrzuca istniejącą prezentację wykładową (PDF lub PPTX) do odświeżenia:
- **100% wierności merytorycznej:** zachowaj wszystkie definicje, fakty, liczby, nazwiska, wzory i kod; braki oznacz `[DO UZUPEŁNIENIA]`, a poprawione oczywiste literówki wypisz w podsumowaniu.
- **Schematy i zdjęcia:** proste diagramy blokowe/sieciowe przerysuj jako czyste inline SVG (najlepiej z krokami `.frag data-step="1"` w `.media-split`); dla zdjęć lub złożonych zrzutów wstaw `.media-placeholder` z numerem slajdu źródłowego do podmiany.
- **Zero meta-komentarzy na rzutniku:** w stopkach (`data-cue`) i tytułach nie pisz o „łączeniu slajdów” ani „odświeżaniu” — treść ma brzmieć jak naturalny, profesjonalny wykład.
- **Higiena prawna:** materiałów wykładowcy **nigdy** nie commituj do publicznego repozytorium (zapisuj wyniki wyłącznie w lokalnym, ignorowanym folderze `wyniki-testow/`).

Stosuj rygorystycznie:
- **Zero zewnętrznych bibliotek** (czysty HTML + CSS + Vanilla JS).
- **Paleta UEW:** `#192878`, `#FAAF0F`, `#b47a00`, `#ffffff`, `#323232`, `#62666f`, `#e2e3e8`, `#73BE78`, `#643C82`, `#AFE1FA`, `#B4B4B4`.
- **Typografia:** `Poppins` (`@font-face` lokalny lub Google Fonts jako fallback + `sans-serif`), `font-variant-numeric: tabular-nums`, polskie przecinki dziesiętne.
- **Logo:** nie używaj animacji na logo i nie osadzaj w publicznym repo plików graficznych logo UEW. Jeśli użytkownik pracuje lokalnie i chce oficjalny branding UEW, sprawdź czy istnieje `assets/uew-logo.svg` — jeśli nie, uruchom `python3 scripts/podlacz-logo-uew.py` (rozpakuje `~/Downloads/UEW.zip`, a jeśli brak paczki, poproś użytkownika o pobranie jej kliknięciem w przeglądarce z `https://uew.pl/wp-content/uploads/2024/03/UEW.zip`).
- **Każdy slajd (`<section class="slide">`):**
  - atrybuty `data-title`, `data-part`, `data-crumb`,
  - wspólny nagłówek i stopka wstrzykiwane raz przez JS (albo spójne w HTML),
  - notatki w `<aside class="speaker">` z szacowanym czasem (np. `ok. 45 s`) i znacznikami kroków `[klik 1]`, `[klik 2]`.
- **Silnik nawigacji:**
  - `→`, `PageDown`, `Spacja`, `Enter` → następny krok (`.frag` / kontroler) lub następny slajd,
  - `←`, `PageUp`, `Backspace` → poprzedni slajd od razu w stanie końcowym,
  - `G` (spis slajdów), `F` (fullscreen), `N` (notatki), `R` (powtórz animację), `Home`/`End`, kliknięcie (70% prawo / 30% lewo) oraz dyskretny pasek `.dock` w prawym dolnym rogu,
  - `hashchange` (`#1`, `#2`, …) bez przeładowania strony,
  - pełne czyszczenie `setTimeout` i `requestAnimationFrame` przy zmianie slajdu.
- **Eksport do PDF:**
  - `@media print` z `@page { size: 1600px 900px; margin: 0 }`, `print-color-adjust: exact`, wszystkie slajdy i fragmenty widoczne w stanie końcowym,
  - zdarzenie `beforeprint` przełączające wszystkie wykresy/liczniki w stan końcowy.
- **Dostępność:** `@media (prefers-reduced-motion: reduce)`.

## Krok 4: Weryfikacja jakości (obowiązkowa przed oddaniem)
Sprawdź kod (i — jeśli masz dostęp do przeglądarki/Chrome — zrzuty ekranu każdego slajdu) pod kątem najczęstszych błędów modeli AI:
1. **Przepełnienie i pułapki CSS:** czy któryś slajd ma zbyt dużo treści wchodzącej na stopkę? Czy selektory typu `.kpi > span` nie łamią zagnieżdżonych `<span data-v="...">` do nowych linii? Czy `display: flex` nie zjadł spacji między tekstem a `<span>`?
2. **Skalowanie w wąskim oknie:** czy `.viewport` ma `grid-template: minmax(0,1fr)/minmax(0,1fr)` albo pozycjonowanie absolutne z ujemnymi marginesami (samo `display: grid; place-items: center` psuje centrowanie poniżej 1600 px)?
3. **Jakość wizualna i motion design:** czy slajdy mają głębię (delikatne cienie, karty-kotwice `--brand`, subtelny dryfujący wzór tła, skośny *wipe*, `data-words` + zakreślacz `em`, gradient pod wykresem SVG i pulsujący punkt kluczowy)?
4. **Kontrast:** czy gdziekolwiek użyto żółtego `#FAAF0F` jako koloru tekstu na białym tle? Jeśli tak — zamień na `#b47a00` lub `#192878`.
5. **Błędy JS / SVG:** sprawdź poprawność składni JS, unikalność `id` w SVG (`<linearGradient>`, `<mask>`, `<pattern>`) i czy `viewBox` wykresów mieści wszystkie etykiety.
6. **Spójność danych:** sprawdź, czy sumy, średnie i liczby w tekście, na wykresach SVG i w notatkach mówcy są identyczne.
7. **PDF i cofanie:** upewnij się, że `beforeprint` + `@media print` nie zostawiają niewidocznych elementów, a `Cmd/Ctrl + P` i `Cmd/Ctrl + R` nie są przechwytywane przez handler klawiatury.

Na koniec wypisz użytkownikowi:
- liczbę slajdów i szacowany czas wystąpienia,
- listę ewentualnych miejsc `[DO UZUPEŁNIENIA]`,
- krótką instrukcję otwarcia pliku i eksportu do PDF (`Cmd/Ctrl + P`).
