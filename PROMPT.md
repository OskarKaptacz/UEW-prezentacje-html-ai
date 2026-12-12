# Gotowy prompt do przeglądarki (Microsoft Copilot / ChatGPT / Claude / Gemini)

Nie korzystasz z gita ani VS Code? Wybierz jeden z poniższych wariantów.

---

## Wariant 0 (NAJLEPSZY dla wykładowcy i Microsoft Copilot): z gotowym silnikiem z tego repo

1. Kliknij na GitHubie **Code → Download ZIP** i rozpakuj folder na komputerze.
2. Załącz w czacie (Microsoft Copilot / ChatGPT / Claude / Gemini) lekki plik [`szablon.html`](szablon.html) i wyślij ten prompt:

```text
Przygotuj nową prezentację, modyfikując wyłącznie załączony plik szablon.html (NIE przepisuj i NIE zmieniaj odwołań do engine/uew-slides.css ani engine/uew-slides.js — silnik animacji i wyglądu jest już gotowy).

ZASADY:
- Używaj wyłącznie gotowych klas z szablon.html (.cover, .title-wrap, .bubbles, .cover-kpis, .row.r3/.r4, .box, .band, .stat, .stat.hl, .stat.warm, .ptbl, .timeline, .notice, .facts, .chart-grid) oraz UEWSlides.lineChart(...) i UEWSlides.init(...).
- Wszystkie liczby zapisz raz w stałej DATA w <script> i generuj z nich karty/tabele/wykres. Nie zmyślaj liczb — brakujące oznacz [DO UZUPEŁNIENIA].
- Na każdym slajdzie dodaj krótkie notatki mówcy w <aside class="speaker"> z szacowanym czasem i krokami [klik 1], [klik 2].
- Zwróć pełny kod gotowego pliku szablon.html (bez skracania).

MÓJ TEMAT I MATERIAŁY:
- Temat: [WPISZ TEMAT]
- Liczba slajdów i czas: [NP. 8 slajdów, ok. 6 minut]
- Moje notatki i dane:
[WKLEJ SWOJE NOTATKI, PUNKTY, LICZBY]
```

3. Podmień zawartość `szablon.html` w rozpakowanym folderze i otwórz go dwuklikiem w przeglądarce (a jeśli chcesz wysłać komuś **jeden samowystarczalny plik**, uruchom `python3 scripts/zbuduj-jeden-plik.py szablon.html prezentacja.html`).
4. *(Opcjonalnie)* Chcesz oficjalne logo i wzór UEW? Pobierz `UEW.zip` z https://uew.pl/materialy-do-pobrania/ i wrzuć pliki jako `assets/uew-logo.svg` oraz `assets/uew-pattern.svg` — silnik wykryje je automatycznie.

---

## Wariant 1: pojedynczy plik HTML z załączonym `WYTYCZNE.md` (bez folderu `engine/`)

Załącz plik [`WYTYCZNE.md`](WYTYCZNE.md) (albo wklej jego treść poniżej) i wyślij ten prompt:

```text
Przygotuj kompletną prezentację jako JEDEN, samowystarczalny plik HTML (HTML + CSS + czysty JavaScript, bez zewnętrznych bibliotek), ściśle według załączonych wytycznych (WYTYCZNE.md).

DANE O PREZENTACJI:
- Temat: [WPISZ TEMAT]
- Przedmiot / kontekst: [NP. Metodyki zarządzania projektami / UEW]
- Liczba slajdów i czas: [NP. 8–10 slajdów, ok. 6 minut]
- Odbiorcy: [NP. wykładowca i grupa ćwiczeniowa]
- Motyw przewodni (opcjonalnie): [NP. pulpit analityczny / okno czatu / minimalizm redakcyjny]

MOJE NOTATKI I DANE (nie wymyślaj dodatkowych liczb — jeśli czegoś brakuje, oznacz [DO UZUPEŁNIENIA]):
[WKLEJ SWOJE NOTATKI, PUNKTY, LICZBY, TABELE]

WYMAGANIA NA KOŃCU:
1. Zwróć cały, kompletny kod jednego pliku HTML gotowy do zapisania jako prezentacja.html.
2. Wszystkie wykresy narysuj jako czyste inline SVG generowane z jednego obiektu danych w JS.
3. Na każdym slajdzie dodaj notatki mówcy w <aside class="speaker"> (z czasem i krokami [klik 1], [klik 2]).
4. Zapewnij działający eksport do PDF (@media print 1600×900 + beforeprint w stanie końcowym).
5. Nie używaj zewnętrznych plików graficznych logo — wstaw neutralny placeholder z komentarzem, gdzie podłożyć lokalny plik assets/uew-logo.svg.
```

---

## Wariant 2 (szybki): bez załączania plików

Skopiuj całość poniżej i uzupełnij sekcję w nawiasach kwadratowych:

```text
Stwórz profesjonalną prezentację jako JEDEN, samowystarczalny plik HTML (czysty HTML + CSS + Vanilla JS, bez zewnętrznych bibliotek), gotowy do otwarcia dwuklikiem w przeglądarce.

ZASADY WIZUALNE I TECHNICZNE:
1. Stała scena 1600×900 centrowana na ekranie (użyj grid-template: minmax(0,1fr)/minmax(0,1fr); place-items: center albo position: absolute; left: 50%; top: 50%; margin: -450px 0 0 -800px) i skalowana przez transform: scale(Math.min(innerWidth/1600, innerHeight/900)). Marginesy boczne 72px, treść między top: 186px a bottom: 100px — nic nie może się ucinać ani nachodzić na stopkę.
2. Paleta kolorów i głębia (styl UEW): tło slajdu #ffffff z subtelnym dryfującym wzorem geometrycznym, główny granat #192878, akcent żółty #FAAF0F (jako tło/podkreślenie; do tekstu na białym tle używaj ciemniejszego #b47a00), tekst #323232, opisy #62666f, linie #e2e3e8; kolory pomocnicze do wykresów: #73BE78, #643C82, #AFE1FA, #B4B4B4. Wyróżniaj kluczowe kafelki jako ciemnogranatowe karty-kotwice (#192878 z białym tekstem i żółtą etykietą), dodawaj lekkie granatowe cienie (rgba(25,40,120,.08)).
3. Typografia: Poppins (Google Fonts + fallback sans-serif), tabular-nums dla liczb, polskie przecinki dziesiętne. Uważaj na selektory CSS: pisz .kpi > span zamiast .kpi span (żeby zagnieżdżone liczby nie łamały linii) i nie łącz display: flex ze spacjami obok <span>.
4. Bez ścian tekstu: max 1 główna myśl i 3–5 krótkich punktów/kart na slajd. Zróżnicowane układy (okładka, karty, 2 kolumny z wykresem SVG + KPI, tabela, wniosek/cytat, podsumowanie).
5. Dane i wykresy: zapisz wszystkie liczby raz w stałej JS i generuj z nich inline SVG (z gradientem pod krzywą, adnotacjami i pulsującym punktem kluczowym) oraz tabele, żeby liczby nigdzie się nie rozjeżdżały. Nie wymyślaj danych — braki oznacz [DO UZUPEŁNIENIA].
6. Animacje i nawigacja:
   - miękki najazd kamery w obrębie jednej części (data-part) i skośna plansza przejścia (wipe, skewX(-14deg)) z podwójną żółtą krawędzią przy zmianie części,
   - tytuły wchodzące słowo po słowie z rysowanym żółtym zakreślaczem na <em>, kroki na kliknięcie (.frag) na slajdach z wykresem,
   - skróty: →/←/Spacja/PageDown/PageUp, F (fullscreen), N (panel notatek mówcy), R (powtórz animację), hash URL (#1, #2...), bez blokowania Cmd/Ctrl+P/R,
   - cofanie (←) cofa o cały slajd w stanie końcowym; → w trakcie animacji kończy ją od razu; czyść wszystkie timery/RAF przy zmianie slajdu,
   - respektuj prefers-reduced-motion.
7. Notatki mówcy: na każdym slajdzie dodaj ukryte <aside class="speaker"> z szacowanym czasem (np. "ok. 40 s") i krokami [klik 1], [klik 2], pokazywane po naciśnięciu klawisza N.
8. Eksport do PDF (Plan B): @media print z @page { size: 1600px 900px; margin: 0 }, print-color-adjust: exact, każdy slajd jako jedna strona w stanie końcowym + zdarzenie beforeprint ustawiające wykresy i liczniki w stanie końcowym.
9. W prawym górnym rogu zostaw neutralny placeholder tekstowy na logo z komentarzem HTML, gdzie wstawić lokalny plik assets/uew-logo.svg (logo nigdy nie może być animowane).

TEMAT I MATERIAŁY:
- Temat: [WPISZ TEMAT]
- Liczba slajdów / czas: [NP. 8 slajdów, ok. 5 minut]
- Notatki i dane:
[WKLEJ TUTAJ SWOJE NOTATKI I LICZBY]

Zwróć kompletny, gotowy kod pliku HTML bez skracania ("...reszta kodu...").
```

---

## Jak zapisać wynik z przeglądarki?
1. Skopiuj cały wygenerowany kod HTML (od `<!DOCTYPE html>` do `</html>`).
2. Wklej go do Notatnika / TextEdit (tryb zwykłego tekstu) lub VS Code i zapisz jako **`prezentacja.html`** (kodowanie UTF-8).
3. Kliknij plik dwa razy — otworzy się w przeglądarce.
4. Jeśli coś na jednym ze slajdów się nie mieści albo wykres wygląda źle, napisz w tym samym czacie konkretną poprawkę, np.: *„Na slajdzie 4 tabela nachodzi na stopkę — zmniejsz padding wierszy i rozbij na 2 kolumny”*.
