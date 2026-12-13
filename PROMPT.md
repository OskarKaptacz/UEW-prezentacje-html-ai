# Gotowy prompt do przeglądarki (Microsoft Copilot / ChatGPT / Claude / Gemini)

Nie korzystasz z gita ani VS Code? Wybierz jeden z poniższych wariantów.

> **Dla użytkowników Claude (`Settings → Skills`) i Copilot Studio:** dostępna jest gotowa paczka **[`uew-prezentacja-html-skill.zip`](uew-prezentacja-html-skill.zip)** (`25 KB`). W uczelnianym **Microsoft 365 Copilot Chat** wgrane customowe skille nie są obecnie uruchamiane w zwykłym czacie — tam używaj sprawdzonego **Wariantu 0** poniżej (załączenie `szablon-uew-ai.html` przez spinacz).

---

## Wariant 0 (NAJLEPSZY dla uczelnianego Microsoft 365 Copilot / ChatGPT / Claude): załącz jeden plik `szablon-uew-ai.html`

> **Ważne (sprawdzone w teście):** uczelniany **Microsoft 365 Copilot** (`copilot.cloud.microsoft`) nie potrafi pobrać plików z linku na GitHubie (dostaje błąd `403`). **Zamiast wklejać link, pobierz neutralny plik [`szablon-uew-ai.html`](szablon-uew-ai.html) na dysk (ze [strony startowej](https://oskarkaptacz.github.io/UEW-prezentacje-html-ai/)) i załącz go przez spinacz!** Ma on już w komentarzu na górze pełną dokumentację i snippety 14 komponentów v3 oraz zero mylącej treści przykładowej.

1. Pobierz plik [`szablon-uew-ai.html`](szablon-uew-ai.html) (albo całe repo przez **Code → Download ZIP**).
2. Załącz `szablon-uew-ai.html` przez spinacz w Microsoft 365 Copilot / ChatGPT / Claude i wklej ten prompt:

```text
Użyj załączonego pliku szablon-uew-ai.html jako dokładnego szablonu (przeczytaj dokumentację i ściągawkę 14 komponentów v3 w komentarzu na górze pliku).
KRYTYCZNA ZASADA: NIE zmieniaj, NIE upraszczaj i NIE przepisuj sekcji <style> ani silnika UEWSlides w <script>. Skopiuj je w 100% bez zmian (np. skryptem Pythona) i podmień wyłącznie fragment między <!-- === UEW:SLIDES:START === --> a <!-- === UEW:SLIDES:END === --> oraz blok między /* === UEW:DATA:START === */ a /* === UEW:DATA:END === */.

ZASADY:
- Używaj wyłącznie gotowych klas z index.html (.cover, .cover.dark, .section, .title-wrap, .cover-card, .cover-kpis, .row.r2/.r3/.r4, .box, .band, .stat, .stat.hl, .stat.warm, .vs, .vs-col, .ptbl, .ptbl.compact, .matrix2x2, .def-box, .quote, .formula, .code-box, .agenda, .steps, .media-split, .media-full, .timeline, .notice, .facts, .chart-grid) oraz UEWSlides.lineChart(...), UEWSlides.barChart(...) i UEWSlides.init(...).
- Wszystkie liczby zapisz raz w stałej DATA w <script> i generuj z nich karty/tabele/wykres. Nie zmyślaj liczb — brakujące oznacz [DO UZUPEŁNIENIA].
- Na każdym slajdzie dodaj krótkie notatki mówcy w <aside class="speaker"> z szacowanym czasem i krokami [klik 1], [klik 2].
- Nie pisz meta-komentarzy o samym szablonie ani o przerabianiu slajdów w treści slajdów ani w stopce (data-cue) — stopka ma być naturalnym podpisem dla odbiorców.
- Zwróć gotowy, kompletny plik HTML do pobrania.

MÓJ TEMAT I MATERIAŁY:
- Temat: [WPISZ TEMAT]
- Liczba slajdów i czas: [NP. 8 slajdów, ok. 6 minut]
- Moje notatki i dane:
[WKLEJ SWOJE NOTATKI, PUNKTY, LICZBY]
```

3. Pobierz wygenerowany plik `.html` i otwórz go dwuklikiem w przeglądarce (plan B na salę: `Cmd/Ctrl + P` → PDF).
4. *(Opcjonalnie)* Chcesz oficjalne logo i wzór UEW oraz lokalny font Poppins offline? Rozpakuj ZIP repo, pobierz `UEW.zip` z https://uew.pl/materialy-do-pobrania/ i wrzuć pliki jako `assets/uew-logo.svg` oraz `assets/uew-pattern.svg` obok pliku HTML — silnik wykryje je automatycznie.

---

## Wariant 0B: Odświeżacz starych prezentacji (PDF / PPTX → styl UEW)

Masz gotowy wykład albo prezentację w **PDF** lub **PowerPoint (PPTX)** na starym szablonie i chcesz nadać jej nowoczesny wygląd UEW **bez przepisywania treści**?

> **Uczciwa wskazówka o limicie stron:** w przeglądarkowym **Microsoft 365 Copilot** najlepiej wrzucać prezentacje po **5–12 slajdów naraz** (jeden wykład lub rozdział). Jeśli masz cały semestr w jednym pliku (np. 80–170 slajdów), poproś w prompcie o konkretny zakres stron (np. *„przerób tylko slajdy 1–12”*) albo podziel PDF na wykłady.

1. Załącz w Microsoft 365 Copilot / ChatGPT / Claude **dwa pliki przez spinacz**:
   - nasz neutralny szablon [`szablon-uew-ai.html`](szablon-uew-ai.html),
   - swoją starą prezentację (`.pdf` lub `.pptx`).
2. Wklej ten prompt:

```text
Odśwież załączoną prezentację (PDF/PPTX) do nowoczesnego formatu HTML, używając załączonego pliku szablon-uew-ai.html jako dokładnego szablonu (przeczytaj dokumentację i snippety 14 komponentów v3 w komentarzu na górze pliku).

KRYTYCZNA ZASADA TECHNICZNA:
NIE zmieniaj, NIE upraszczaj i NIE przepisuj sekcji <style> ani silnika UEWSlides w <script>. Skopiuj je w 100% bez zmian (np. skryptem Pythona) i podmień wyłącznie fragment między <!-- === UEW:SLIDES:START === --> a <!-- === UEW:SLIDES:END === --> oraz blok między /* === UEW:DATA:START === */ a /* === UEW:DATA:END === */.

ZASADY ODŚWIEŻANIA TREŚCI (100% WIERNOŚCI MERYTORYCZNEJ):
1. Zachowaj wszystkie definicje, fakty, liczby, nazwiska, wzory i kod ze źródła. Nie zmyślaj nowych danych — ewentualne braki oznacz [DO UZUPEŁNIENIA]. Jeśli poprawisz oczywistą literówkę ze źródła, wypisz ją na końcu w podsumowaniu.
2. Zamiast ścian tekstu dobierz właściwy gotowy komponent z silnika v3:
   - okładka wykładu: .cover.dark (lub jasna .cover) + .cover-card z planem,
   - przekładnik między rozdziałami: .slide.section (granatowy, mocny kontrast),
   - plan wykładu: .agenda (z wyróżnionym .now),
   - definicje i cytaty: .def-box oraz .quote,
   - porównania dwóch podejść (zalety/wady, A vs B): .vs + .vs-col (.brand / .hl),
   - tabele wielowierszowe: .ptbl.compact,
   - 4 powiązane pojęcia lub analiza 2×2: .matrix2x2 (.mcell.c-brand/.c-accent/.c-green/.c-violet/.c-sky),
   - wzory matematyczne: .formula (.frac, .vars), kod/SQL/algorytmy: .code-box, kroki procesu: .steps,
   - wykresy liczbowe: UEWSlides.lineChart(...) lub UEWSlides.barChart(...) zasilane z jednej stałej DATA.
3. Rysunki i schematy ze źródła:
   - jeśli źródło ma prosty diagram blokowy/sieciowy/architektury — przerysuj go jako czysty, czytelny inline SVG w .media-split (opcjonalnie z 1–2 krokami .frag data-step="1"),
   - jeśli źródło ma zdjęcie, złożony zrzut ekranu lub ilustrację trudną do przerysowania — wstaw .media-split lub .media-full z .media-placeholder i opisem, jaki obrazek ze slajdu nr X tam podmienić.
4. Długie slajdy z oryginału rozbij na 2 czytelne ekrany (max ~60% zapełnienia), a dwa bardzo skąpe slajdy organizacyjne możesz scalić w jeden przejrzysty slajd.
5. Na każdym slajdzie dodaj krótkie notatki mówcy w <aside class="speaker"> (szacowany czas + treść do powiedzenia).
6. NIE wpisuj w treści slajdów ani w stopce (data-cue) meta-komentarzy typu „połączono dwa slajdy” czy „odświeżony szablon” — stopki mają brzmieć naturalnie na rzutniku.
7. Zwróć gotowy, kompletny plik HTML do pobrania oraz krótką listę: liczba slajdów, poprawione literówki i ewentualne miejsca [DO UZUPEŁNIENIA] lub obrazki do podmiany.

ZAKRES DO ODŚWIEŻENIA:
- Zakres stron/slajdów: [NP. wszystkie slajdy / tylko slajdy 1–12]
- Przedmiot / prowadzący (opcjonalnie, jeśli brak na okładce): [WPISZ LUB ZOSTAW ZE ŹRÓDŁA]
```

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
