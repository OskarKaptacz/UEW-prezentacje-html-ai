# Wytyczne tworzenia prezentacji HTML z pomocą AI (styl UEW)

Ten dokument jest **jednym źródłem prawdy** dla narzędzi AI (GitHub Copilot, Microsoft Copilot, Claude Code, ChatGPT, Cursor, Gemini) oraz dla studentów i wykładowców przygotowujących prezentacje jako pojedynczą stronę WWW (HTML + CSS + JS) zamiast klasycznego PowerPointa.

---

## 1. Cel i filozofia

- Prezentacja ma być **jednym, samowystarczalnym plikiem `.html`** (bez zewnętrznych bibliotek JS/CSS, bez npm, bez budowania — otwierana prosto w przeglądarce i działająca offline).
- Wygląd ma być **czysty, redakcyjny i spójny**: dużo światła, wyraźna hierarchia typograficzna, maksimum 1 główna myśl na slajd.
- **Jedno źródło danych:** wszystkie liczby pojawiające się na wykresach, tablicach i w tabelach muszą pochodzić z jednego obiektu/tablicy w JavaScript, żeby nigdzie się nie rozjeżdżały.
- **Rola AI vs człowieka:** AI odpowiada za układ, kod, wykresy i animacje. Treść, liczby, źródła i weryfikacja merytoryczna należą do autora. **Nie wolno wymyślać danych ani cytowań** — brakujące liczby oznacz wyraźnie jako `[DO UZUPEŁNIENIA]`.

---

## 2. Identyfikacja wizualna (paleta i typografia UEW)

Wytyczne bazują na publicznych zasadach *Systemu Identyfikacji Wizualnej Uniwersytetu Ekonomicznego we Wrocławiu (Księga znaku, 01.2024)*.

### 2.1. Paleta barw (zmienne CSS)

```css
:root {
  /* Barwy podstawowe UEW */
  --brand: #192878;       /* głęboki granat — główny kolor nagłówków i akcentów strukturalnych */
  --brand-2: #24379a;     /* granat pomocniczy */
  --accent: #FAAF0F;      /* żółty — wyróżnienia, znaczniki, aktywne kroki */
  --accent-soft: #fef0cf; /* delikatne tło akcentu */
  --accent-ink: #b47a00;  /* ciemniejszy żółty/ochra o wyższym kontraście na białym tle */

  /* Barwy neutralne / monochromatyczne */
  --paper: #ffffff;       /* tło slajdu */
  --card: #ffffff;        /* tło kart */
  --ink: #323232;         /* główny tekst */
  --muted: #62666f;       /* podpisy, opisy pomocnicze */
  --rule: #e2e3e8;        /* cienkie obramowania i linie siatki */

  /* Barwy dodatkowe z palety UEW (wykresy, statusy, osoby) */
  --sky: #AFE1FA;         /* jasnoniebieski */
  --green: #73BE78;       /* zielony (np. status "gotowe" / trend pozytywny) */
  --green-ink: #1d4a22;
  --green-soft: #e3f3e4;
  --violet: #643C82;      /* fioletowy (np. epiki, serie wtórne) */
  --gray: #B4B4B4;        /* neutralny szary (np. "do zrobienia", linia odniesienia) */
}
```

### 2.2. Zasady użycia kolorów
- Dominuje **białe tło (`--paper`)** i **granat (`--brand`)** z oszczędnym użyciem **żółtego (`--accent`)**.
- Żółtego `#FAAF0F` **nie używaj jako koloru drobnego tekstu na białym tle** (za niski kontrast) — do tekstu na bieli użyj `--accent-ink` (`#b47a00`) lub połóż żółty jako podkład / zakreślacz pod granatowym tekstem.
- Unikaj krzykliwych gradientów, neonowych cieni i przypadkowych kolorów spoza palety.

### 2.3. Typografia
- Krój podstawowy: **Poppins** (wagi `300`, `400`, `500`, `600`, `700`).
- Ładowanie:
  - **tryb offline (zalecany na rzutnik w sali):** lokalne pliki `@font-face` z `assets/fonts/Poppins-*.ttf` (dołączone w tym repozytorium na otwartej licencji SIL OFL — patrz `assets/fonts/OFL.txt`),
  - **tryb pojedynczego pliku bez folderu `assets/`:** Google Fonts jako warstwa dodatkowa + fallback `"Helvetica Neue", Arial, sans-serif`.
- Liczby w tabelach, KPI i wykresach zawsze z `font-variant-numeric: tabular-nums`.
- Polski zapis liczb: przecinek dziesiętny (`262,5 h`, `93,6%`), twarda spacja przed jednostką i po jednoliterowych spójnikach (`w&nbsp;`, `i&nbsp;`, `z&nbsp;`).

### 2.4. Logo i wzór (zasady księgi znaku)
- **Zasada krytyczna:** samego znaku logo uczelni **nie wolno animować**, obracać, rozciągać, zmieniać mu kolorów ani dodawać cieni/efektów.
- Chwilowe zasłonięcie całego slajdu (w tym nagłówka) przez planszę przejścia między rozdziałami (*wipe*) jest dopuszczalne — zasada dotyczy manipulacji samym znakiem.
- Zachowaj wyraźne pole ochronne wokół znaku (prawy górny róg paska nagłówka).
- **W publicznych repozytoriach i szablonach nie umieszczaj plików graficznych logo/patternu UEW.** Użyj neutralnego placeholdera tekstowego/geometrycznego z komentarzem, gdzie użytkownik z UEW może lokalnie podłożyć oficjalne pliki pobrane z https://uew.pl/materialy-do-pobrania/ (np. `assets/uew-logo.svg` i `assets/uew-pattern.svg`).
- Jeśli używasz subtelnego wzoru w tle (`.slide::before`), utrzymuj go delikatnym (`opacity` ok. `0.06–0.12` dla wzoru na ciemnym tle lub `0.35–0.55` dla bardzo jasnego wzoru na bieli) i upewnij się, że nigdy nie obniża czytelności tekstu.

---

## 3. Architektura techniczna slajdów (16:9, skalowanie, brak rozjeżdżania)

### 3.1. Stała scena `1600×900` skalowana do okna
Zamiast budować responsywny układ, który rozsypuje się na różnych projektorach, użyj stałej sceny `1600×900` centrowanej w `.viewport` i skalowanej jedną zmienną `--scale`.

> **Uwaga na CSS Grid w wąskich oknach:** samo `display: grid; place-items: center;` bez `grid-template: minmax(0, 1fr) / minmax(0, 1fr)` nie centruje sceny `1600px` w oknie węższym niż `1600px`. Użyj dokładnie poniższego zapisu (albo centrowania przez `position: absolute; left: 50%; top: 50%; margin: -450px 0 0 -800px;`):

```css
.viewport {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
  background: #0d1440;
  overflow: hidden;
}
.stage {
  width: 1600px;
  height: 900px;
  position: relative;
  transform: scale(var(--scale, 1));
  transform-origin: center;
  flex: none;
  overflow: hidden;
  background: var(--paper);
}
```

```js
const fit = () => stage.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
addEventListener('resize', fit);
fit();
```

### 3.2. Siatka i marginesy
- Bezpieczne marginesy boczne: **`72px`** z lewej i prawej.
- Pasek górny (`.top`): `top: 44px` — zawiera plakietkę tematu/projektu, okruszek sekcji (`.crumb`) oraz opcjonalne logo po prawej.
- Tytuł slajdu (`h2`): `left: 72px; top: 100px; font-size: 42px; font-weight: 600` + krótka żółta belka akcentowa (`56×4px`) pod nagłówkiem.
- Obszar treści (`.content`): `top: 186px; bottom: 100px; left: 72px; right: 72px`.
- Stopka (`.footer` / pasek dolny): `bottom: 30px; height: 50px` — krótka wskazówka, kontekst lub źródło danych.
- **Zero przepełnienia (overflow):** treść musi mieścić się w scenie `1600×900` bez ucinania i bez nachodzenia elementów na stopkę ani na nagłówek.

### 3.3. Struktura pojedynczego slajdu (kompatybilna z pilotem i notatkami)
Każdy slajd to `<section class="slide">`:

```html
<section class="slide" data-title="Tytuł slajdu" data-part="1" data-crumb="Część 1 · Kontekst">
  <h2 data-words>Krótki tytuł z <em>wyróżnieniem</em></h2>
  <div class="content">
    <!-- treść slajdu: karty, wykres SVG, tabela -->
  </div>
  <aside class="speaker">
    <b>Autor</b> · ok. 40 s · <b>2 kliknięcia</b>
    <p>Treść do powiedzenia przy tym slajdzie.</p>
    <p>[klik 1: opis kroku] Co mówisz po pierwszym kliknięciu.</p>
    <p>[klik 2: opis kroku] Co mówisz po drugim kliknięciu.</p>
  </aside>
</section>
```

- `data-title` — krótki tytuł widoczny w spisie slajdów i na pilocie.
- `data-part` — identyfikator rozdziału (zmiana `data-part` uruchamia planszę przejścia między częściami).
- `data-words` (na `h2`) — skrypt przy starcie dzieli tekst nagłówka na osobne słowa `<span class="w" style="--wi:N">`, dzięki czemu tytuł wchodzi płynnie słowo po słowie z subtelnym rozmyciem (`blur(6px) → 0`).
- `data-krok` (opcjonalnie ustawiany przez JS na slajdach z krokami) — bieżący krok animacji.
- `<aside class="speaker">` — ukryte na rzutniku (`display: none`), pokazywane pod klawiszem `N` oraz czytane przez zewnętrzne piloty prezentacji.

---

## 4. Jakość wizualna i motion design („efekt wideo”, nie płaski szablon)

Różnica między przeciętnym slajdem HTML a prezentacją robiącą wrażenie „jak wideo” leży w **głębi, kontraście brył i choreografii ruchu**. Unikaj płaskich, jednakowych białych kart z szarą ramką `1px` na pustym białym tle.

### 4.1. Głębia i kontrast brył
- **Subtelna faktura tła:** na każdym slajdzie dodaj delikatny geometryczny wzór tła (np. subtelne linie/siatka SVG z niską przezroczystością lub lokalny `uew-pattern.svg`), który powoli dryfuje (`@keyframes drift`, ~26 s, `translate3d`).
- **Karty-kotwice (anchor cards):** na slajdach z kilkoma kafelkami KPI albo sekcjami wyróżnij **1 kluczową kartę** pełnym tłem `--brand` (`#192878`), białym tekstem i etykietą w kolorze `--accent` (`#FAAF0F`) — obok pozostałych białych kart z delikatnym granatowym cieniem (`box-shadow: 0 10px 30px rgba(25, 40, 120, .08)`).
- **Spójna rama i pasek dolny:** zamiast nudnej szarej kreski u dołu, zastosuj zaokrągloną kapsułę/pasek kontekstu (`border-radius: 16px`, lekkie półprzezroczyste tło, kontekst po lewej, źródło i znacznik po prawej).

### 4.2. Choreografia animacji i przejść
1. **Jedna krzywa płynności:** `--ease: cubic-bezier(.2, .8, .2, 1)`.
2. **Dwa poziomy przejść między slajdami:**
   - **w obrębie jednej części (`samePart`)** — miękki najazd kamery (~300 ms wyjście z delikatnym `blur(3px)`, wejście z `scale(1.025) blur(4px) → none`, 0,8 s),
   - **przy zmianie części (inny `data-part`)** — kinowa, skośna plansza przejścia (*wipe*: `skewX(-14deg)`) w kolorze `--brand` z podwójną krawędzią `--accent` (`14px`) i wyprostowanym napisem (`skewX(14deg)`) pokazującym numer i tytuł nowego rozdziału (~1,2 s), po której nowy slajd „osiada” najazdem (`scale(1.06) blur(10px) → none`, 1,4 s).
3. **Ożywiona typografia nagłówków:**
   - słowa w `h2[data-words]` wchodzą kaskadowo (`--wi * 80ms`, `translateY(12px) blur(6px) → none`),
   - żółta kreska `h2::after` wysuwa się od lewej (`scaleX(0 → 1)`),
   - wyróżnione słowo `h2 em` dostaje animowany efekt żółtego „zakreślacza” (`background-size: 0 100% → 100% 100%`).
4. **Kaskadowe wejścia elementów (`[data-a]`):** elementy wchodzą lekko od dołu z małym opóźnieniem (`--d: 0, 1, 2… × 70 ms`).
5. **Kroki na kliknięcie (`.frag`):** na slajdach z wykresem lub argumentacją odsłaniaj warstwy kolejno strzałką `→`. Zawsze pokazuj dyskretny wskaźnik liczby kroków w prawym górnym rogu.
6. **Wykresy SVG klasy „editorial / motion”:**
   - Buduj wykresy jako **czyste inline SVG generowane w JS** z jednej tablicy danych.
   - Dodaj elementy budujące głębię: delikatne **wypełnienie gradientowe pod krzywą** (`<linearGradient>`), kreskowane tło strefy porównawczej/przyszłości (`<pattern>`), **adnotacje z cienką przerywaną linią wskazującą** (*callouts*), oraz **pulsujący pierścień (`@keyframes pulse`)** wokół kluczowego punktu.
   - Animuj rysowanie głównej linii płynnie po krzywej (`requestAnimationFrame` lub maska `stroke-dashoffset`) razem z ruchomym punktem prowadzącym i odliczaniem kluczowych KPI (`countUp`).
   - Jeśli prezentacja ma tablice kart (np. Kanban / Scrum Board), animuj przeloty kart techniką **FLIP** (Web Animations API).
7. **Cofanie i przeskakiwanie bez czekania:**
   - Gdy cofamy się (`←`), przechodzimy o **cały slajd wstecz** i od razu wyświetlamy jego **stan końcowy** (bez odgrywania długiej animacji od zera).
   - Ponowne naciśnięcie `→` w trakcie trwającej animacji natychmiast ją kończy i pokazuje stan gotowy.
   - Zawsze czyść wszystkie `setTimeout`, `requestAnimationFrame` i Web Animations przy zmianie slajdu.
8. **Dostępność:** respektuj `@media (prefers-reduced-motion: reduce)` — wyłączaj długie animacje i ruchy tła.

---

## 5. Sterowanie i nawigacja

Prezentacja musi obsługiwać standardowe skróty oraz nawigację przez hash URL:

- `→`, `PageDown`, `Spacja`, `Enter` — kończy trwającą animację, albo odsłania następny krok (`.frag`), albo przechodzi na następny slajd,
- `←`, `PageUp`, `Backspace` — poprzedni slajd (zawsze o cały slajd wstecz, od razu w stanie końcowym),
- `Home` / `End` — pierwszy / ostatni slajd,
- `F` — pełny ekran (`requestFullscreen` / `exitFullscreen`),
- `N` — pokazanie/ukrycie dolnego panelu z notatkami mówcy,
- `R` — powtórzenie animacji bieżącego slajdu,
- kliknięcie w prawą część ekranu (70%) = dalej, w lewą (30%) = wstecz (z ignorowaniem kliknięć w panel notatek),
- `hashchange` (`#1`, `#2`, …) — przejście do wybranego slajdu bez przeładowywania strony,
- dyskretny pasek postępu u góry (`height: 3px; background: var(--accent)`) i licznik `nr / suma` w rogu.

---

## 6. Plan B: eksport do PDF (`@media print`)

Każda prezentacja **musi** dać się wyeksportować w przeglądarce (`Ctrl/Cmd + P` → *Zapisz jako PDF*) jako czysty zapasowy plik PDF:

- `@page { size: 1600px 900px; margin: 0; }`
- Każdy `.slide` staje się osobną stroną (`break-after: page; position: relative; visibility: visible !important;`).
- Wszystkie animowane elementy (`[data-a]`, `.frag`, maski SVG, tytuły) są wymuszone w **stanie końcowym** (`opacity: 1 !important; transform: none !important;`).
- Zdarzenie `window.addEventListener('beforeprint', ...)` ustawia wszystkie kontrolery JS (wykresy, liczniki, tablice) w stanie końcowym.
- Elementy interfejsu (`.progress`, `.counter`, `.notes`, `.hint`, `.wipe`, `.clicks`) są ukryte (`display: none !important;`).
- `body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }` żeby kolory teł nie znikały przy druku.

---

## 7. Projektowanie treści (higiena slajdów)

- **Nie rób ścian tekstu:** maksymalnie 3–5 krótkich punktów albo 2–4 karty na slajd. Pełne zdania do powiedzenia przenieś do `<aside class="speaker">`.
- **Motyw przewodni dopasowany do tematu:** jeśli temat ma naturalną metaforę wizualną (np. czat, pulpit analityczny, karta procesu, mapa drogowa), wykorzystaj ją spójnie w nagłówku/stopce lub na slajdzie tytułowym — ale nie kosztem czytelności.
- **Różnorodność układów:** przeplataj typy slajdów (np. tytuł → karty 3-kolumnowe → wykres SVG + boksy KPI po prawej → tabela z wyróżnieniem → cytat/cel w dużej ramce → podsumowanie liczbowe), unikaj 5 identycznych slajdów z listą punktowaną pod rząd.
- **Komponenty akademickie v3 dostępne w silniku `engine/`:**
  - `.slide.cover.dark` (ciemna okładka UEW pod białe logo) i `.slide.section` (zatrzymany ciemny slajd rozdziałowy),
  - `.agenda` (plan wykładu ze stanami `.done` / `.now`) i `.bib` (spis literatury),
  - `.vs` (porównanie 2-kolumnowe `.vs-col` + `.vs-col.hl`) oraz `.ptbl.compact` (6–9 wierszy bez wylewania się ze slajdu),
  - `.matrix2x2` (4 ćwiartki `.mcell` z kolorami `.c-green`/`.c-accent`/`.c-violet`/`.c-sky` — SWOT, macierz ryzyk),
  - `.media-split` / `.media-full` / `.media-placeholder` (obrazki, schematy, diagramy ze źródłem),
  - `.def-box` (definicja z terminem) i `.quote` (cytat z autorem `.cite`),
  - `.formula` (wzór z ułamkami `.frac` i legendą zmiennych `.vars`) oraz `.code-box` (kod / SQL / reguły `IF → THEN`),
  - `.steps` (numerowana procedura krok po kroku pod `.frag`),
  - `UEWSlides.barChart(...)` (wykres słupkowy SVG z animacją i poziomą linią celu),
  - nawigacja dla długich wykładów: spis slajdów (**klawisz `G`**) i dyskretny pasek przycisków w dolnym rogu (pojawia się po najechaniu myszką).

---

## 8. Checklista weryfikacji i typowe pułapki CSS

Po wygenerowaniu pliku `.html` sprawdź obowiązkowo (najlepiej **wzrokowo na zrzutach ekranu lub w przeglądarce**, nie tylko w konsoli):

1. **Brak błędów w konsoli przeglądarki** (DevTools → Console).
2. **Skalowanie:** sprawdź okno w proporcjach 16:9, 16:10 oraz wąskie okno (< 1000 px) — scena ma być idealnie wycentrowana bez scrollbara i ucinania.
3. **Brak kolizji i błędów łamania tekstu:** przejrzyj **każdy slajd wizualnie** — czy nic nie wchodzi na stopkę ani nagłówek.
   - **Pułapka #1:** pisząc `.kpi span { display: block }` psujesz zagnieżdżone `<span data-v="...">` w opisie (łamią się do nowych linii). Zawsze używaj selektora dziecka bezpośredniego (`.kpi > span`) albo osobnej klasy (`.kpi-label`).
   - **Pułapka #2:** kontener z `display: flex` zawierający mieszankę zwykłego tekstu i `<span>` (np. `<div>Tygodnie <span>5–10</span></div>`) zjada spacje między elementami (`Tygodnie5–10`). Owiń cały tekst w jeden `<p>`/`<span>` albo użyj `display: block` / `line-height`.
4. **Kroki i cofanie:** przejdź całą prezentację `→`, potem cofnij `←`, przetestuj `R`, `N`, `F` oraz zmianę `#numer` w pasku adresu (i upewnij się, że `Cmd/Ctrl + P` oraz `Cmd/Ctrl + R` nie są blokowane).
5. **Spójność liczb:** wszystkie sumy, średnie, procenty i daty muszą zgadzać się między slajdami i z notatkami mówcy.
6. **Eksport PDF:** naciśnij `Cmd/Ctrl + P` i obejrzyj podgląd wydruku — czy każdy slajd zajmuje dokładnie jedną stronę w stanie końcowym i ma zachowane kolory tła.
7. **Branding:** jeśli użyto logo UEW, sprawdź, czy nie jest animowane, zniekształcone ani zasłonięte na stałe.
