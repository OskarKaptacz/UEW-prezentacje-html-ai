<a id="readme-top"></a>

<div align="center">

# UEW-prezentacje-html-ai

**Nowoczesne, animowane prezentacje HTML w stylu identyfikacji wizualnej UEW — generowane z pomocą AI (w tym uczelnianego Microsoft 365 Copilot), bez instalowania programów i bez znajomości kodu.**

![Licencja](https://img.shields.io/badge/licencja-MIT-192878)
![Zero zależności](https://img.shields.io/badge/HTML%2FCSS%2FJS-0%20bibliotek-FAAF0F)
![Microsoft 365 Copilot](https://img.shields.io/badge/Microsoft%20365%20Copilot-przetestowane-73BE78)
![PDF](https://img.shields.io/badge/eksport%20PDF-1600%C3%97900-192878)

<p>
  <a href="https://oskarkaptacz.github.io/UEW-prezentacje-html-ai/"><strong>Podgląd na żywo (Demo) »</strong></a>
  ·
  <a href="#jak-zacząć-dla-osób-nietechnicznych">Jak zacząć (bez kodu)</a>
  ·
  <a href="#jak-to-wygląda">Zrzuty ekranu</a>
  ·
  <a href="#porównanie-modeli-ai-jakość-czas-koszt">Tabela modeli</a>
  ·
  <a href="RESEARCH.md">Pełny research</a>
  ·
  <a href="#oficjalne-logo-uew-i-nota-prawna">Logo UEW i licencja</a>
</p>

</div>

---

## Jak zacząć (dla osób nietechnicznych)

Nie potrzebujesz gita, terminala ani wiedzy programistycznej. Wystarczy przeglądarka i uczelniane konto **Microsoft 365 Copilot** (`copilot.cloud.microsoft`) albo ChatGPT / Claude.

### 3 kroki do gotowej prezentacji (ok. 3 minuty)

1. **Pobierz jeden plik wzorca [`index.html`](index.html)** na swój komputer *(otwórz link i kliknij ikonę pobierania Raw / `Download raw file`)*.
2. **Otwórz [`copilot.cloud.microsoft`](https://copilot.cloud.microsoft)** (konto uczelniane UEW), kliknij spinacz **Dodaj załącznik**, wybierz pobrany plik `index.html` i wklej gotowy prompt z [**`PROMPT.md` (Wariant 0)**](PROMPT.md) ze swoim tematem i notatkami.
   > **Ważne:** nie wklejaj w Microsoft 365 Copilot samego linku do GitHuba — jego środowisko dostaje wtedy błąd `403` i nie czyta szablonu. Po załączeniu pliku przez spinacz Copilot zachowuje **100% stylu UEW** i od razu pokazuje podgląd na żywo!
3. **Pobierz wygenerowany plik `.html` i otwórz go dwuklikiem w przeglądarce:**
   - `→` / `←` lub `Spacja` — następny krok animacji / poprzedni slajd,
   - `G` — spis wszystkich slajdów (szybki skok na długim wykładzie),
   - `F` — pełny ekran na rzutniku,
   - `N` — panel notatek mówcy (czas + tekst do powiedzenia),
   - `Cmd + P` / `Ctrl + P` → **Zapisz jako PDF** — gotowy zapasowy PDF (`1600×900`, każdy slajd w stanie końcowym).
   - *(Nie musisz pamiętać skrótów — po najechaniu myszką w prawy dolny róg pojawia się dyskretny pasek przycisków: `← → Spis Notatki PDF Pełny ekran`.)*

### Masz już stary wykład w PDF lub PowerPoint? (Tryb „Odświeżacza”)

Nie musisz pisać prezentacji od zera. W [**`PROMPT.md` (Wariant 0B)**](PROMPT.md#wariant-0b-odświeżacz-starych-prezentacji-pdf--pptx--styl-uew) znajdziesz gotowy prompt do odświeżania istniejących wykładów: załączasz w AI nasz plik [`index.html`](index.html) **oraz swój plik `.pdf` / `.pptx`**, a AI przenosi 100% merytoryki (definicje, tabele, wzory, kod, a nawet proste schematy przerysowane na klikalne SVG) na czysty styl UEW. *(Dla przeglądarkowego Copilota najlepiej podawać po 5–12 slajdów naraz.)*

---

## Jak to wygląda

Prezentacja ma stałą scenę `1600×900` (nic się nie rozjeżdża między komputerami), płynne przejścia między rozdziałami (*wipe*), wykresy SVG rysowane krok po kroku z jednego źródła danych, notatki mówcy i perfekcyjny eksport do PDF.

| Okładka (uniwersalny styl akademicki) | Wykres SVG z krokami animacji i KPI |
|---|---|
| ![Okładka wzorca w stylu UEW](docs/research/03-silnik-uew-okladka.png) | ![Wykres SVG z pasem wyróżnienia i kartami KPI](docs/research/04-silnik-uew-wykres.png) |

### Efekt na żywo z uczelnianego Microsoft 365 Copilot (0 zł, ok. 1 minuta)

| ❌ Sam link do GitHuba (błąd `403` — bez szablonu) | ✅ Załączony plik `index.html` (100% naszego stylu UEW) |
|---|---|
| ![Copilot bez załącznika](docs/research/05-m365-copilot-sam-link.png) | ![Copilot z załączonym index.html](docs/research/06-m365-copilot-z-index-html.png) |

---

## Research: co odkryliśmy podczas testów

Pełny raport z 5 eksperymentów i 8 zrzutami porównawczymi znajduje się w [**`RESEARCH.md`**](RESEARCH.md). Najważniejsze wnioski w skrócie:

1. **Same wytyczne tekstowe (Markdown) nie wystarczają.** Nawet bardzo mocny model (**Claude Sonnet 5.5**) generujący kod od zera z samego opisu wyprodukował poprawny, ale wizualnie płaski szablon (`19/20` technicznie + 2 drobne błędy CSS widoczne dopiero na zrzutach).
2. **Wydzielony silnik (`engine/`) wyrównuje poziom wszystkich modeli.** Gdy AI nie musi wymyślać 1000+ linii CSS i silnika animacji, tylko wypełnia gotowe klasy i obiekt `DATA`, to **darmowy DeepSeek (0 zł)**, **szybki Haiku (~$0,64)** i **uczelniany Microsoft 365 Copilot (0 zł)** osiągają ten sam wysoki poziom wizualny co najdroższe modele.
3. **Styl musi być uniwersalny.** Domyślny motyw to czysty układ akademicko-biznesowy (dla każdego przedmiotu), a styl „czatu AI” jest dostępny jako opcjonalny `theme: 'chat'`.
4. **Działa w podglądzie Copilota i offline.** Silnik jest zabezpieczony przed ograniczeniami sandboxa `iframe` (CSP + `history.replaceState`) i ma dołączony otwarty font **Poppins** (`SIL OFL`).
5. **Uczelniany Copilot radzi sobie z „Odświeżaczem” realnych wykładów PDF.** W teście na prawdziwym 10-slajdowym wykładzie PDF + `index.html` v3 Microsoft 365 Copilot (`Auto`, 0 zł) wygenerował kompletne 10 slajdów w **35 sekund** — z przerysowanym schematem SVG na kliknięcie, poprawioną literówką, spisem `G` i zerem błędów w podglądzie na żywo.

---

## Porównanie modeli AI (jakość, czas, koszt)

Wszystkie modele w serii v2 przetestowano na tym samym, fikcyjnym 5-slajdowym briefie (*„Wpływ pracy hybrydowej na wydajność małego zespołu IT”*) z oceną na zrzutach ekranu z Chrome i w PDF (szczegóły i rubryka 22 pkt w [`TESTY-MODELI.md`](TESTY-MODELI.md)):

| Narzędzie / Model | Sposób użycia | Jakość | Czas | Szac. koszt* | Dla kogo najlepszy |
|---|---|---:|---:|---:|---|
| **Microsoft 365 Copilot** (`Auto`) | Przeglądarka (konto UEW) + załączony `index.html` | **100% stylu UEW** | **~1 min** | **0 zł** *(licencja UEW)* | **Wykładowcy i studenci nietechniczni** (zero instalacji, podgląd na żywo) |
| **Claude Haiku 5.5** | Claude Code + skill v2 + `engine/` | **21 / 22** | **1 min 34 s** | **~$0,64** *(1,71 mln tok.)* | **Najlepszy stosunek szybkości i ceny** w CLI (5,5× taniej niż Sonnet) |
| **Claude Sonnet 5.5** | Claude Code + skill v2 + `engine/` | **22 / 22** | **3 min 38 s** *(z audytem Chrome)* | **~$3,51** *(3,66 mln tok.)* | Najdokładniejszy audyt wizualny (sam robi zrzuty w Chrome i poprawia detale) |
| **Gemini 4 Carbon** (`high`) | Antigravity + `AGENTS.md` + `engine/` | **22 / 22** | **10 min 27 s** | w planie | Najbogatsze wizualnie układy kart i tabel |
| **DeepSeek V4.1 Flash Free** | OpenCode + `AGENTS.md` + `engine/` | **22 / 22** | **10 min 51 s** *(103 kroki)* | **0 zł** *(darmowy)* | **Studenci bez płatnych subskrypcji** (sam sprawdza PDF/PNG w Chrome) |
| *Claude Sonnet 5.5 (test v1)* | *Same wytyczne Markdown (bez silnika)* | *19 / 20 (płaski)* | *5 min 04 s* | *~$2,94 (1,56 mln tok.)* | *Punkt odniesienia — pokazuje, dlaczego gotowy silnik jest kluczowy* |
| *Microsoft 365 Copilot (błąd)* | *Sam link do GitHuba (bez załącznika)* | *niezaliczony* | *~53 s* | *0 zł* | *Przestroga: GitHub zwraca `403` w sandboxie Copilota* |

*\*Koszty API dla Claude policzone z rzeczywistych lokalnych logów JSONL (input/output/cache read/cache write). Przy subskrypcji miesięcznej zużywa to limit okna zamiast opłaty za tokeny. Szczegółowe notatki z każdego przebiegu: [`TESTY-MODELI.md`](TESTY-MODELI.md).*

---

## Dla osób technicznych (VS Code / Copilot / Claude Code / OpenCode)

Jeśli pracujesz z edytorem kodu lub w terminalu, nie edytuj długiego `index.html` — edytuj lekki [`szablon.html`](szablon.html) (~230 linii samej treści i obiektu `DATA`), a na koniec sklej go w jeden niezniszczalny plik:

```bash
git clone https://github.com/OskarKaptacz/UEW-prezentacje-html-ai.git
cd UEW-prezentacje-html-ai

# Po wygenerowaniu lub edycji szablon.html sklej w 1 samowystarczalny plik:
python3 scripts/zbuduj-jeden-plik.py szablon.html moja-prezentacja.html
```

Repozytorium ma gotowe instrukcje dla wszystkich popularnych narzędzi:
- **GitHub Copilot (VS Code / github.com):** [`.github/copilot-instructions.md`](.github/copilot-instructions.md) *(darmowy dla studentów w GitHub Education Pack)*
- **Claude Code (skill):** [`.claude/skills/uew-prezentacja-html/SKILL.md`](.claude/skills/uew-prezentacja-html/SKILL.md) + [`CLAUDE.md`](CLAUDE.md)
- **Codex / Cursor / Gemini / OpenCode:** [`AGENTS.md`](AGENTS.md)

### Struktura plików

| Plik / folder | Rola |
|---|---|
| [`index.html`](index.html) | Gotowy, samowystarczalny wzorzec (CSS, JS i neutralny wzór w środku) — do załączenia w Microsoft 365 Copilot lub otwarcia solo. |
| [`szablon.html`](szablon.html) | Lekki plik źródłowy (~230 linii) podpinający `engine/` — do edycji w VS Code / IDE. |
| [`engine/`](engine/) | Silnik wizualny i animacji (`uew-slides.css`, `uew-slides.js`, otwarty `default-pattern.svg`). |
| [`assets/fonts/`](assets/fonts/) | Krój pisma **Poppins** na otwartej licencji SIL OFL ([`OFL.txt`](assets/fonts/OFL.txt)) — pełna praca offline. |
| [`scripts/zbuduj-jeden-plik.py`](scripts/zbuduj-jeden-plik.py) | Skleja lekki plik + `engine/` w pojedynczy samowystarczalny `.html`. |
| [`scripts/podlacz-logo-uew.py`](scripts/podlacz-logo-uew.py) | Rozpakowuje pobraną w przeglądarce paczkę `UEW.zip` i podpina lokalnie logo oraz wzór UEW. |
| [`PROMPT.md`](PROMPT.md) | Gotowe prompty „kopiuj–wklej” do przeglądarek (Wariant 0 z `index.html`, Wariant 1 i 2 bez silnika). |
| [`WYTYCZNE.md`](WYTYCZNE.md) | Pełna specyfikacja kolorów, siatki `1600×900`, animacji, notatek i checklisty jakości. |
| [`RESEARCH.md`](RESEARCH.md) & [`TESTY-MODELI.md`](TESTY-MODELI.md) | Raport z eksperymentów (ze zrzutami) oraz stały brief i rubryka benchmarkowa. |

---

## Oficjalne logo UEW i nota prawna

- To jest **nieoficjalny, studencki projekt edukacyjny**, niepowiązany formalnie z władzami ani Biurem Komunikacji i Promocji UEW.
- **W tym repozytorium nie ma plików graficznych logo, sygnetu ani wzoru UEW.** Zamiast nich silnik używa otwartego, geometrycznego wzoru `engine/default-pattern.svg` i neutralnego monogramu.
- Chcesz użyć oficjalnego brandingu UEW na swojej prezentacji? Pobierz pliki bezpośrednio ze strony uczelni:
  - **Strona główna materiałów:** https://uew.pl/materialy-do-pobrania/
  - **Paczka logo i wzorów (`UEW.zip`):** https://uew.pl/wp-content/uploads/2024/03/UEW.zip
  - **Księga identyfikacji wizualnej — I. Logo (`PDF`):** https://uew.pl/wp-content/uploads/2024/03/UEW_SIW_I_Logo.pdf
  - **Oficjalny szablon PowerPoint UEW (`Prezentacja.pptx`):** https://uew.pl/wp-content/uploads/2024/03/Prezentacja.pptx
  - **Logo jubileuszowe 80-lecia UEW (`PNG`):** https://uew.pl/wp-content/uploads/2026/10/UEW_logo80_poziom_biale_rgb-2-scaled-768x384.png
- **Automatyczne podpięcie (1 kliknięcie + skrypt):** po pobraniu `UEW.zip` w przeglądarce uruchom:
  ```bash
  python3 scripts/podlacz-logo-uew.py
  ```
  Skrypt sam znajdzie `UEW.zip` w `~/Downloads` i zapisze `assets/uew-logo.svg`, `assets/uew-logo-biale.svg` oraz `assets/uew-pattern.svg`. Silnik wykryje je automatycznie (bez animowania znaku, zgodnie z Księgą znaku). Pliki `assets/uew-*` są w `.gitignore`, więc nigdy nie trafią przypadkiem na GitHuba.

---

## Plan rozwoju

- [x] Spisanie wytycznych wizualnych i technicznych (`WYTYCZNE.md`) + font Poppins offline (`SIL OFL`)
- [x] Wydzielenie gotowego silnika (`engine/`) z uniwersalnym stylem akademickim i opcjonalnym `theme: 'chat'`
- [x] Samowystarczalny [`index.html`](index.html), skrypt sklejający i skrypt `podlacz-logo-uew.py`
- [x] Testy porównawcze 5 modeli (Microsoft 365 Copilot, Claude Haiku/Sonnet 5.5, Gemini 4 Carbon, DeepSeek V4.1 Flash Free) + [`RESEARCH.md`](RESEARCH.md)
- [x] Przebudowa `README.md` pod osoby nietechniczne ze zrzutami ekranu i tabelą modeli
- [x] Pakiet komponentów akademickich v3 w silniku: ciemna okładka UEW (`.cover.dark`), slajd rozdziałowy (`.section`), porównanie `.vs`, `.ptbl.compact`, macierz 2×2 (`.matrix2x2`), wzory (`.formula`), kod (`.code-box`), definicje/cytaty, plan wykładu (`.agenda`), grafiki (`.media-split`/`.media-full`), wykres słupkowy (`UEWSlides.barChart`), spis slajdów (`G`) i pasek przycisków w rogu
- [x] Tryb „Odświeżacza prezentacji” (PDF/PPTX → styl UEW) w `PROMPT.md` i `SKILL.md` + testy na prawdziwym 10-slajdowym wykładzie (w tym w uczelnianym Microsoft 365 Copilot: 35 s, 0 zł)
- [ ] Ręczne testy GitHub Copilot (VS Code) i ChatGPT
- [x] Publikacja podglądu na żywo przez GitHub Pages: **https://oskarkaptacz.github.io/UEW-prezentacje-html-ai/**

---

## Licencja

Kod i dokumentacja w tym repozytorium są udostępnione na licencji **[MIT](LICENSE)**.
Krój pisma Poppins: **[SIL Open Font License 1.1](assets/fonts/OFL.txt)**.

<p align="right">(<a href="#readme-top">powrót na górę</a>)</p>
