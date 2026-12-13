# Research: jak tworzyć prezentacje HTML z AI na UEW (wnioski z eksperymentów)

Ten dokument zbiera wszystkie obserwacje, testy praktyczne i decyzje projektowe podjęte podczas budowy repozytorium **UEW-prezentacje-html-ai** (grudzień 2026). Jego celem jest odpowiedź na praktyczne pytanie:

> **Jak sprawić, żeby student lub wykładowca — korzystając z narzędzi AI dostępnych na uczelni (szczególnie Microsoft 365 Copilot) i bez znajomości HTML/CSS/JS — mógł wygenerować spójną, nowoczesną, animowaną prezentację w stylu UEW?**

---

## 1. Punkt wyjścia: dlaczego HTML zamiast PowerPointa (i gdzie leży haczyk)

Klasyczne prezentacje tworzone z pomocą AI (eksport do PPTX lub slajdy generowane w generatorach online) często cierpią na trzy problemy:
1. Rozjeżdżająca się typografia i niespójne układy między częściami przygotowywanymi przez różne osoby w zespole.
2. Wykresy jako statyczne obrazki oderwane od liczb w tekście i tabelach.
3. Brak płynnych, spójnych animacji danych (np. wykres rysowany krok po kroku przy omawianiu).

Zastosowanie **pojedynczego pliku HTML (stała scena `1600×900` skalowana proporcjonalnie + jedno źródło danych w JS + inline SVG + `@media print` do zapasowego PDF)** rozwiązuje te trzy problemy naraz — **pod warunkiem**, że rozwiążemy dwa realne ograniczenia:
- **Bariera techniczna:** zwykły wykładowca nie będzie ręcznie poprawiał 1000+ linii HTML/CSS/JS, gdy animacja lub margines się rozjadą.
- **Aspekt prawny:** w otwartym repozytorium na GitHubie nie wolno redystrybuować zastrzeżonych plików graficznych uczelni (logo, sygnet, pattern UEW).

---

## 2. Kwestie prawne i identyfikacja wizualna UEW

Sprawdziliśmy, co może bezpiecznie trafić do otwartego repozytorium na licencji MIT:

| Zasób | Status w publicznym repo | Jak to rozwiązaliśmy |
|---|---|---|
| Własny kod HTML/CSS/JS silnika i szablonu | **Dozwolone (MIT)** | Własny kod bez zewnętrznych bibliotek. |
| Kody kolorów HEX (`#192878`, `#FAAF0F`, …) | **Dozwolone** | Zdefiniowane jako zmienne CSS zgodnie z publiczną Księgą znaku UEW (01.2024). |
| Krój pisma **Poppins** | **Dozwolone (SIL OFL)** | Pliki `Poppins-*.ttf` dołączone w `assets/fonts/` razem z licencją [`OFL.txt`](assets/fonts/OFL.txt) — gwarantuje działanie offline. |
| Pliki logo, sygnetu i wzoru UEW (`uew-*.svg`) | **NIE umieszczamy w repo** | W repo jest otwarty geometryczny wzór (`engine/default-pattern.svg`) + neutralny monogram. W `README.md` podlinkowaliśmy oficjalną stronę [`uew.pl/materialy-do-pobrania/`](https://uew.pl/materialy-do-pobrania/), a silnik **automatycznie podmienia logo i wzór**, gdy użytkownik lokalnie wrzuci `assets/uew-logo.svg` i `assets/uew-pattern.svg` (oba wzorce są w `.gitignore`). |
| Zasada Księgi znaku nt. logo | **Obowiązuje w kodzie** | Logo nigdy nie jest animowane, obracane ani zniekształcane. |

---

## 3. Eksperyment 1: „Czyste” wytyczne w Markdown (Claude Sonnet 5.5, zero-shot)

Pierwszą hipotezą było: *„wystarczy dobrze opisać styl i zasady w `WYTYCZNE.md`, a mocny model AI sam wygeneruje świetną prezentację od zera”*.

Przetestowaliśmy to na **Claude Sonnet 5.5** (jeden przebieg, 0 rund poprawek) na fikcyjnym 6-slajdowym briefie z [`TESTY-MODELI.md`](TESTY-MODELI.md).

### Wyniki
- **Technicznie: 19 / 20 pkt.** Kod był kompletny (658 linii), bez błędów w konsoli, z idealnym 6-stronnym PDF-em `1600×900`, jednym obiektem `DATA`, bez wymyślonego budżetu (`[DO UZUPEŁNIENIA]`).
- **Co model sam wyłapał w naszych wytycznych v1:**
  1. Błąd w pierwotnym CSS `WYTYCZNE.md` §3.1: samo `display: grid; place-items: center` bez `grid-template: minmax(0,1fr)/minmax(0,1fr)` nie centruje sceny `1600px` w oknie węższym niż `1600px`.
  2. Niespójność matematyczną w naszym pierwszym briefie testowym („średnio 38 h” vs seria dająca `41,3 h`) — model zaznaczył to w notatce mówcy zamiast ukryć błąd.
- **Co wyłapaliśmy dopiero na zrzutach ekranu (wizualnie):**
  1. **Wizualny sufit samego Markdowna:** prezentacja była czysta i poprawna, ale **płaska** — proste białe boksy, brak faktury tła, brak granatowych kart-kotwic, skromny prostokątny *wipe* zamiast kinowych przejść.
  2. **2 subtelne bugi CSS niewidoczne w konsoli:** selektor `.kpi span { display: block }` (zamiast `.kpi > span`) łamał zagnieżdżone liczby `<span data-v="...">` do osobnych linii, a `display: flex` na pasku osi czasu usuwał spacje obok `<span>` (`Tygodnie5–10`).

![Wykres wygenerowany zero-shot przez Claude Sonnet 5.5 z samych wytycznych Markdown](docs/research/01-sonnet-zeroshot-wykres.png)

![Drobny błąd CSS (.kpi span zamiast .kpi > span) wyłapany dopiero na zrzucie ekranu](docs/research/02-sonnet-zeroshot-bug-css.png)

### Wniosek z Eksperymentu 1
**Same wytyczne tekstowe nie wystarczają**, żeby powtarzalnie uzyskać wysoki poziom wizualny i animacyjny — skoro nawet mocny model (Claude Sonnet 5.5) generuje z samego Markdowna „poprawny, ale płaski szablon”, słabsze modele przeglądarkowe poradzą sobie znacznie gorzej.

---

## 4. Eksperyment 2: Wydzielenie gotowego silnika (`engine/`) + uniwersalizacja stylu

Zamiast kazać każdemu modelowi pisać 1000+ linii CSS i silnika animacji od zera, wydzieliliśmy warstwę wizualną do gotowego silnika:
- `engine/uew-slides.css` + `engine/uew-slides.js` + `engine/default-pattern.svg`.
- **Uniwersalizacja stylu:** zrezygnowaliśmy z domyślnej stylistyki „chatbota AI” (gwiazdka, kropki pisania, stopka z przyciskiem `↵`), bo pasowała wyłącznie do tematów o AI. Domyślnym stylem jest teraz **ponadczasowy układ akademicko-biznesowy UEW** (czysta metka przedmiotu, stopka z numerem slajdu, okładka z granatową kartą „Plan wystąpienia”), a wariant czatu został jako opcjonalny parametr `theme: 'chat'`.
- **Problem pojedynczego pliku vs folderu `engine/`:** otwieranie lekkiego `szablon.html` w izolowanym podglądzie plików (bez dostępu do sąsiedniego folderu `engine/`, np. z załącznika maila lub w panelu podglądu) pokazywało go bez CSS. Rozwiązaliśmy to dodając skrypt [`scripts/zbuduj-jeden-plik.py`](scripts/zbuduj-jeden-plik.py), który skleja `szablon.html` + `engine/` + zakodowany `default-pattern.svg` w **jeden, samowystarczalny plik [`index.html`](index.html)**.

![Okładka w uniwersalnym stylu akademickim na gotowym silniku UEW](docs/research/03-silnik-uew-okladka.png)

![Wykres SVG na gotowym silniku: gradient pod krzywą, pas szczytu T6, kapsuła spadku i karty-kotwice](docs/research/04-silnik-uew-wykres.png)

---

## 5. Eksperyment 3: Uczelniany Microsoft 365 Copilot (`copilot.cloud.microsoft`)

Większość studentów i wykładowców UEW ma dostęp przede wszystkim do uczelnianego **Microsoft 365 Copilot** w przeglądarce (`Auto`, konto uczelniane z ochroną danych). Przetestowaliśmy dwa realne scenariusze, jakich użyłby wykładowca.

### Próba 3A: Podanie samego linku do GitHuba
- **Prompt:** link do `https://github.com/OskarKaptacz/UEW-prezentacje-html-ai` + 5-slajdowy brief na fikcyjny temat (*„Wpływ pracy hybrydowej na wydajność małego zespołu IT”*).
- **Wynik:** **PORAŻKA wizualna.** Środowisko wykonawcze Copilota zwróciło błąd **`403`** przy próbie pobrania plików z GitHuba. Copilot uczciwie dopisał ostrzeżenie i wygenerował zupełnie generyczną, ciemną prezentację bez palety UEW, bez sceny `1600×900` i z ciężkimi przyciskami u dołu.
- **Ważne odkrycie pozytywne:** Microsoft 365 Copilot automatycznie uruchomił własny **Code Interpreter**, zapisał gotowy plik HTML na **OneDrive** i wyświetlił go w **wbudowanym podglądzie HTML na żywo**!

![Microsoft 365 Copilot — próba 3A z samym linkiem do GitHuba (błąd 403, generyczny wygląd)](docs/research/05-m365-copilot-sam-link.png)

### Próba 3B: Załączenie jednego pliku `index.html` przez spinacz
- **Prompt:** załączony przez spinacz samowystarczalny plik [`index.html`](index.html) + wyraźna instrukcja: *„NIE zmieniaj `<style>` ani silnika `UEWSlides` w `<script>` — skopiuj je bez zmian i podmień wyłącznie slajdy oraz obiekt `DATA`”*.
- **Wynik:** **PEŁNY SUKCES W 1 KROKU (0 poprawek)!** Uczelniany Microsoft 365 Copilot w Code Interpreterze skopiował cały silnik bez strat, podmienił wyłącznie treść i dane, sam poprawnie wyliczył średnie (`3,56 h/dzień` i `5,10 h/dzień`) i od razu wyświetlił gotową prezentację w **100% naszym stylu UEW**.

![Microsoft 365 Copilot — próba 3B z załączonym plikiem index.html (100% naszego stylu UEW w 1 kroku)](docs/research/06-m365-copilot-z-index-html.png)

### Odkryte i naprawione błędy podglądu HTML w Microsoft 365 Copilot (v2.1)
Podczas próby 3B podgląd na żywo w Copilocie wyświetlił czerwony komunikat *„Skrypt nie został poprawnie uruchomiony na tej stronie”*. Analiza konsoli wykazała dwie przyczyny specyficzne dla izolowanego `iframe` Copilota:
1. `history.replaceState(null, '', '#' + (n + 1))` rzuca `SecurityError` w dokumencie `origin: null` → owinięte w `try { ... } catch (_) {}` w `engine/uew-slides.js` (plus pomijanie sondowania lokalnych obrazków w `about:`/`data:`/`blob:`).
2. Zewnętrzny `<link href="https://fonts.googleapis.com/...">` był blokowany przez Content Security Policy sandboxa (`style-src 'unsafe-inline'`) → usunięty z bundla `scripts/zbuduj-jeden-plik.py` (lokalnie z folderem `assets/fonts/` ładuje się Poppins z `@font-face`, a w podglądzie Copilota działa bez błędów CSP).

---

## 6. Eksperyment 4: Porównanie 5 modeli na tym samym briefie i silniku v2

Aby sprawdzić, czy jakość zależy od najdroższego modelu AI, czy od **dobrze zaprojektowanego silnika + instrukcji**, uruchomiliśmy ten sam 5-slajdowy brief (*„Wpływ pracy hybrydowej na wydajność małego zespołu IT”*) na 4 kolejnych modelach w CLI/IDE (obok przetestowanego wcześniej Microsoft 365 Copilot):

| Model / Narzędzie | Sposób użycia | Ocena | Czas | Koszt / tokeny | Obserwacja |
|---|---|---:|---:|---:|---|
| **Microsoft 365 Copilot** (`Auto`) | Załączony `index.html` (przeglądarka UEW) | **100% stylu UEW** | **~1 min** | **0 zł** (licencja UEW) | Najszybszy, zero instalacji, podgląd na żywo |
| **Claude Haiku 5.5** | Skill v2 + `engine/` | **21 / 22** | **1 min 34 s** | **~$0,64** (1,71 mln tok.) | Najszybszy agent CLI; 5,5× tańszy od Sonneta przy niemal identycznym efekcie |
| **Claude Sonnet 5.5** | Skill v2 + `engine/` | **22 / 22** | **3 min 38 s** | **~$3,51** (3,66 mln tok.) | Sam zrobił audyt na zrzutach z Chrome i wyłapał bug `<br>` w panelu notatek silnika |
| **Gemini 4 Carbon** (`high`) | `AGENTS.md` + `engine/` | **22 / 22** | **10 min 27 s** | w planie | Najbogatsze merytorycznie i wizualnie układy (slajd 2 z `.big` + `.meter`, suma zespołu w tabeli) |
| **DeepSeek V4.1 Flash Free** | `AGENTS.md` + `engine/` (OpenCode) | **22 / 22** | **10 min 51 s** | **0 zł** (darmowy) | Darmowy model sam zweryfikował 5 stron PDF w Chrome i naprawił 3 kolizje |

![Wykres z testu v2: Claude Sonnet 5.5 ze skillem (22/22)](docs/research/07-sonnet-skill-v2-wykres.png)

![Wykres z testu v2: darmowy DeepSeek V4.1 Flash Free (22/22, 0 zł)](docs/research/08-deepseek-free-v2-wykres.png)

> **Główny wniosek Eksperymentu 4:** wydzielenie gotowego silnika (`engine/uew-slides.css` + `engine/uew-slides.js`) wyrównuje poziom między modelami. Nawet **darmowy DeepSeek**, **tani Haiku (~$0,64)** oraz **uczelniany Microsoft 365 Copilot (0 zł)** osiągają ten sam wysoki poziom wizualny i animacyjny co najdroższe modele.

---

## 7. Pięć głębszych obserwacji z testów modeli

Poza główną tabelą wyników z logów i zrzutów wyłoniło się pięć praktycznych wniosków ważnych przy wdrażaniu AI do codziennej pracy na uczelni:

1. **Paradoks kosztu pętli weryfikacji (Haiku `$0,64` vs Sonnet `$3,51`).** Ponad 5-krotna różnica kosztu nie wynikała wyłącznie z ceny tokenów — **Haiku** poprzestał na kontroli składni JS i oddał plik w `1 min 34 s` (`21/22`), natomiast **Sonnet** i **DeepSeek** uruchomiły pełną pętlę w headless Chrome (render PDF/PNG → obejrzenie zrzutów → poprawki), co ponad dwukrotnie zwiększyło zużycie tokenów i czasu. Praktyczny wybór: albo szybki i tani przebieg + 15-sekundowe spojrzenie człowieka, albo pełna autoweryfikacja na darmowym modelu (`DeepSeek = 0 zł`).
2. **Czysta konsola JS nie oznacza poprawnego slajdu.** Wszystkie realne błędy wizualne w naszych testach — łamanie zagnieżdżonego `<span>` w `.kpi`, zjedzone spacje w flexboxie, etykieta `3,7 h` stykająca się z kapsułą `+1,3 h`, tytuł okładki wchodzący na karty KPI czy duplikat atrybutu `style=` — dawały **0 błędów w konsoli DevTools**. Dopiero zrzuty ekranu z przeglądarki lub podgląd PDF ujawniają kolizje układu.
3. **Dlaczego Microsoft 365 Copilot nie ucina 2500-liniowego `index.html`.** Zwykłe czaty AI (bez interpretera kodu) przy plikach powyżej ~700 linii często skracają wynik komentarzem `/* ...reszta stylów bez zmian... */`. W **Wariancie 0** celowo wskazujemy użycie skryptu Pythona: Copilot uruchamia **Code Interpreter**, kopiuje `<style>` i `<script>` bez utraty ani jednego znaku, a generuje wyłącznie ~150 linii treści slajdów.
4. **„Osobowości redakcyjne” modeli po ujednoliceniu CSS.** Gdy gotowy silnik zdejmuje problem wyglądu, wyraźnie widać różnice w stylu redakcyjnym: *Gemini 4 Carbon* najchętniej wzbogaca slajdy o paski postępu i dodatkowe KPI, *Claude Sonnet* jest najbardziej rygorystyczny metodologicznie (wprost odróżnia „czas skupienia” od „wydajności” i oddziela fakty od hipotez), *DeepSeek* najdłużej szlifuje detale iteracyjnie (103 kroki), a *Claude Haiku* stawia na maksymalną zwięzłość.
5. **100% skuteczności znacznika `[DO UZUPEŁNIENIA]` (zero halucynacji budżetu).** W każdym z 5 przetestowanych modeli (włącznie z przeglądarkowym Copilotem) jawna reguła w prompcie sprawiła, że żaden model nie wymyślił brakującej kwoty „budżetu narzędzi”. Na uczelni to kluczowe zabezpieczenie przed cichym dopisywaniem fałszywych danych.

---

## 8. Eksperyment 5: „Odświeżacz” istniejącego wykładu PDF w uczelnianym Microsoft 365 Copilot (silnik v3)

Po rozbudowie silnika do **v3** (na podstawie audytu rzeczywistych wykładów akademickich: ciemna okładka `.cover.dark`, przekładnik `.slide.section`, porównanie `.vs`, tabela `.ptbl.compact`, macierz `.matrix2x2`, definicje `.def-box`, wzory `.formula`, kod `.code-box`, spis slajdów `G` i dyskretny pasek `.dock`) przetestowaliśmy najbardziej praktyczny scenariusz dla wykładowców:

> **Czy uczelniany Microsoft 365 Copilot (`Auto`, 0 zł) poradzi sobie z odświeżeniem prawdziwego, 10-slajdowego wykładu ze starego PDF (zawierającego definicje, prosty schemat sieciowy i tabelę porównawczą) w jednym przebiegu?**

### Przebieg i wynik (test lokalny — materiały źródłowe nie są publikowane w repo)
- **Wejście:** załączone przez spinacz dwa pliki — nasz samowystarczalny [`index.html`](index.html) (silnik v3) + 10-slajdowy wykład PDF + prompt z [`PROMPT.md` (Wariant 0B)](PROMPT.md#wariant-0b-odświeżacz-starych-prezentacji-pdf--pptx--styl-uew).
- **Czas wykonania:** **35 sekund** (Code Interpreter w Pythonie, zapis automatyczny na OneDrive, **0 zł**).
- **Jakość w podglądzie na żywo:**
  - **0 błędów JS i CSP** (poprawki sandboxa `iframe` z v2.1 całkowicie wyeliminowały wcześniejszy komunikat o błędzie skryptu).
  - **10/10 slajdów** z zachowaniem pełnej merytoryki, notatek mówcy (`N`), działającego spisu slajdów (`G`) i paska sterowania `.dock`.
  - **Przerysowanie starego diagramu:** statyczny, przestarzały rysunek architektury z PDF został automatycznie zamieniony na czysty, wektorowy schemat inline SVG w palecie UEW z animacją na kliknięcie (`.frag data-step="1"`).
  - **Korekta redakcyjna:** Copilot sam wykrył i poprawił literówkę obecną w oryginalnym nagłówku tabeli oraz udokumentował ją w podsumowaniu.
- **Wniosek praktyczny:** obawa, że przeglądarkowy czat uczelniany okaże się zbyt słaby na realne wykłady, **nie potwierdziła się dla pojedynczego wykładu (5–12 slajdów)**. Warunkiem sukcesu jest załączenie gotowego `szablon-uew-ai.html` v3.1 i wyraźny nakaz skopiowania silnika bez zmian przez Code Interpreter. Przy bardzo długich plikach semestralnych (np. 80–170 slajdów) należy wskazywać zakres stron (po 10–12 slajdów naraz).

---

## 9. Eksperyment 6: Test paczki Skilla (`.zip` z `SKILL.md`) w uczelnianym Microsoft 365 Copilot

Uczelniany Microsoft 365 Copilot wyświetla w zakładce **Plugins → `Add ⌄` → `Upload`** formularz wgrywania własnych skilli (*„Must be a `SKILL.md` file or a `.zip` package that includes a `SKILL.md` file”*). Sprawdziliśmy, czy wykładowca może wgrać raz naszą paczkę [`uew-prezentacja-html-skill.zip`](uew-prezentacja-html-skill.zip) (`SKILL.md` + `assets/szablon-uew-ai.html`), żeby nie musiał już załączać pliku w każdym czacie.

### Wynik testu na koncie uczelnianym UEW
- **Upload i walidacja YAML:** **SUKCES** — *Agent & Skill Builder* w Microsoft 365 Copilot przyjął plik `.zip` bez błędu, wczytał treść `SKILL.md` oraz umieścił `assets/szablon-uew-ai.html` w sekcji `Files`, a skill pojawił się w pickerze czatu (`uew-prezentacja-html`).
- **Wywołanie w czacie** (zarówno opisowo, jak i po jawnym przypięciu tagu `uew-prezentacja-html`): **BŁĄD SYSTEMOWY `Resource not found`** — Copilot odpowiedział, że spróbował uruchomić skill `uew-prezentacja-html`, system zwrócił błąd `Resource not found`, więc wygenerował generyczną ciemną prezentację bez naszego szablonu UEW.
- **Wniosek:** na edukacyjnej licencji M365 Copilot Chat interfejs pozwala wgrać i wybrać własny skill `.zip`, ale warstwa wykonawcza czatu nie udostępnia jeszcze customowego skilla (ani jego zasobów `assets/`) w sesji Code Interpretera. Dlatego **jedyną sprawdzoną i niezawodną metodą w uczelnianym Microsoft 365 Copilot pozostaje załączenie neutralnego pliku [`szablon-uew-ai.html`](szablon-uew-ai.html) przez spinacz** (100% stylu UEW, 35–53 s, 0 zł), natomiast paczka `.zip` pozostaje w repo dla użytkowników **Claude (`Settings → Skills`)** oraz płatnego **Copilot Studio**.

---

## 10. Rekomendacja końcowa: jakiej ścieżki użyć na UEW?

| Ścieżka | Dla kogo | Co trzeba zainstalować | Jak to działa | Jakość wizualna |
|---|---|---|---|---|
| **A. Microsoft 365 Copilot + załączony `index.html`** *(Wariant 0 i 0B w [`PROMPT.md`](PROMPT.md))* | **Wykładowcy i studenci nietechniczni** (konto uczelniane UEW) | **Nic** (tylko przeglądarka) | Pobierasz `index.html`, załączasz przez spinacz w `copilot.cloud.microsoft` (dla odświeżenia: razem ze starym PDF/PPTX), wklejasz prompt i pobierasz gotowy plik HTML. | **Wysoka** (100% silnika UEW, zero grzebania w kodzie) |
| **B. VS Code + GitHub Copilot + `szablon.html`** | Studenci techniczni (darmowy GitHub Education Pack) | VS Code + git | Edytujesz krótki `szablon.html` (~230 linii) z `.github/copilot-instructions.md`, na koniec sklejasz 1 plik skryptem Pythona. | **Bardzo wysoka** (łatwe iteracje i własne komponenty) |
| **C. Claude Code / Cursor / Codex** | Zespoły projektowe, złożone wizualizacje (np. tablice FLIP, niestandardowe wykresy) | CLI / IDE | Pełna praca na repo + skill `.claude/skills/uew-prezentacja-html/SKILL.md` + automatyczne testy w Chrome/PDF. | **Maksymalna** (możliwość rozbudowy silnika) |

---

## 11. Najważniejsze zasady, które potwierdził ten research

1. **Nie każ AI wymyślać silnika od zera.** Oddzielenie gotowego, sprawdzonego silnika (`<style>` + `UEWSlides`) od treści slajdów i `DATA` podnosi jakość nawet w przeglądarkowym Copilocie do poziomu ręcznie dopracowanej prezentacji.
2. **Zawsze sprawdzaj slajdy wzrokowo, nie tylko w konsoli.** Drobne błędy CSS (jak łamanie `<span>` czy zjedzone spacje w flexboxie) nie zgłaszają żadnych błędów w DevTools.
3. **W uczelnianym Microsoft 365 Copilot załączaj plik zamiast linku do GitHuba.** Link daje błąd `403`, natomiast załączony `index.html` uruchamia Code Interpreter z podglądem na żywo.
4. **Plan B (`Cmd/Ctrl + P` → PDF `1600×900`) jest obowiązkowy.** Nawet jeśli na komputerze przy rzutniku zabraknie internetu albo przeglądarka będzie stara, zapasowy PDF wygląda identycznie jak slajdy w stanie końcowym.
