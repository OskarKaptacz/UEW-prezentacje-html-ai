# UEW-prezentacje-html-ai

Wytyczne, prompty i skille dla narzędzi AI (**GitHub Copilot, Microsoft Copilot, Claude Code, ChatGPT, Cursor, Gemini**) do tworzenia nowoczesnych, spójnych wizualnie prezentacji jako **pojedynczego pliku HTML** (z animacjami, wykresami SVG generowanymi z danych, notatkami mówcy i eksportem do PDF) — dopasowanych kolorystycznie i typograficznie do identyfikacji wizualnej **Uniwersytetu Ekonomicznego we Wrocławiu (UEW)**.

> **Status projektu:** gotowy **silnik wizualny i animacji** (`engine/uew-slides.css` + `engine/uew-slides.js`) + lekki wzorzec [`index.html`](index.html) (~220 linii samej treści i danych `DATA`) + wytyczne i instrukcje dla Copilota, Claude, ChatGPT i Gemini. Zobacz wyniki testów modeli w [`TESTY-MODELI.md`](TESTY-MODELI.md).

---

## Nota prawna i oficjalne materiały UEW

- To jest **nieoficjalny, studencki projekt edukacyjny**, niepowiązany formalnie z władzami ani Biurem Komunikacji i Promocji UEW.
- **W tym repozytorium nie ma plików graficznych logo, sygnetu ani wzoru (patternu) UEW.** Zamiast nich silnik używa otwartego, neutralnego wzoru geometrycznego (`engine/default-pattern.svg`) oraz neutralnego monogramu.
- Jeśli przygotowujesz prezentację na zajęcia UEW i chcesz użyć oficjalnego brandingu, pobierz pliki bezpośrednio ze strony uczelni:
  - **Strona główna materiałów:** https://uew.pl/materialy-do-pobrania/
  - **Paczka logo i wzorów (`UEW.zip`):** https://uew.pl/wp-content/uploads/2024/03/UEW.zip
  - **Księga identyfikacji wizualnej — I. Logo (`PDF`):** https://uew.pl/wp-content/uploads/2024/03/UEW_SIW_I_Logo.pdf
  - **Oficjalny szablon PowerPoint UEW (`Prezentacja.pptx`):** https://uew.pl/wp-content/uploads/2024/03/Prezentacja.pptx
  - **Logo jubileuszowe 80-lecia UEW (`PNG`):** https://uew.pl/wp-content/uploads/2026/10/UEW_logo80_poziom_biale_rgb-2-scaled-768x384.png
- **Automatyczne podpinanie w silniku (1 kliknięcie + skrypt):** pobierz w przeglądarce `UEW.zip` z linku wyżej, a następnie uruchom:
  ```bash
  python3 scripts/podlacz-logo-uew.py
  ```
  Skrypt sam znajdzie `UEW.zip` w `~/Downloads`, rozpakuje właściwe SVG jako `assets/uew-logo.svg`, `assets/uew-logo-biale.svg` i `assets/uew-pattern.svg`, a silnik wyświetli oficjalny branding (bez animowania logo). Pliki `assets/uew-*` są w `.gitignore`, więc nie trafią przypadkiem do publicznego repo.
- Krój pisma **Poppins** (dołączony w [`assets/fonts/`](assets/fonts/)) jest na otwartej licencji **SIL Open Font License (OFL)** ([`OFL.txt`](assets/fonts/OFL.txt)) — dzięki temu prezentacje działają w 100% offline.
- Kod i dokumentacja w tym repo są na licencji [MIT](LICENSE).

---

## Co znajduje się w repozytorium

| Plik | Dla kogo / do czego |
|---|---|
| [`index.html`](index.html) | **Gotowy, samowystarczalny plik HTML** (CSS, JS i wzór wbudowane w środku) — otwiera się poprawnie wszędzie jako pojedynczy plik (w przeglądarce, w podglądzie plików, po wysłaniu mailem). |
| [`szablon.html`](szablon.html) | **Lekki plik źródłowy (~230 linii)** samej treści i danych `DATA` podpinający `engine/` — najlepszy do edycji i podania Copilotowi/AI. |
| [`scripts/zbuduj-jeden-plik.py`](scripts/zbuduj-jeden-plik.py) | Skleja `szablon.html` (lub Twój plik) + `engine/` w jeden samowystarczalny plik HTML (`python3 scripts/zbuduj-jeden-plik.py`). |
| [`scripts/podlacz-logo-uew.py`](scripts/podlacz-logo-uew.py) | Automatycznie szuka pobranego w przeglądarce `UEW.zip` (`~/Downloads`) i rozpakowuje lokalnie `assets/uew-logo.svg` i `assets/uew-pattern.svg` (ignorowane przez `.gitignore`). |
| [`engine/uew-slides.css`](engine/uew-slides.css) + [`engine/uew-slides.js`](engine/uew-slides.js) | **Silnik wizualny i animacji** — scena `1600×900`, najazd kamery, skośny *wipe*, `data-words`, zakreślacz `em`, karty-kotwice, generator wykresów SVG (`UEWSlides.lineChart`), notatki mówcy i eksport do PDF. |
| [`WYTYCZNE.md`](WYTYCZNE.md) | **Pełne zasady wizualne i techniczne** — kolory UEW, typografia, układy, animacje, checklista jakości. |
| [`PROMPT.md`](PROMPT.md) | Gotowe prompty **„kopiuj–wklej”** do przeglądarkowego **Microsoft 365 Copilot**, **ChatGPT**, **Claude.ai** lub **Gemini**. |
| [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | Instrukcje automatycznie czytane przez **GitHub Copilot** (VS Code i github.com). |
| [`.claude/skills/uew-prezentacja-html/SKILL.md`](.claude/skills/uew-prezentacja-html/SKILL.md) | Gotowy **skill dla Claude Code**. |
| [`AGENTS.md`](AGENTS.md) i [`CLAUDE.md`](CLAUDE.md) | Punkty wejścia dla agentów AI (**Codex, Cursor, Gemini, Claude Code, Copilot**). |
| [`RESEARCH.md`](RESEARCH.md) | **Raport z naszych eksperymentów (ze zrzutami ekranu)** — porównanie Claude Sonnet zero-shot, silnika UEW oraz uczelnianego Microsoft 365 Copilot (sam link vs załączony `index.html`). |
| [`TESTY-MODELI.md`](TESTY-MODELI.md) | Zestaw testowy (stały brief + rubryka ocen + tabela wyników) do porównania modeli AI. |

---

## Jak zacząć (zależnie od tego, z czego korzystasz)

### Opcja A: Uczelniany Microsoft 365 Copilot / ChatGPT w przeglądarce — zero instalacji (zalecane dla wykładowców)
1. Pobierz pojedynczy plik [`index.html`](index.html) na swój komputer (nie wklejaj samego linku do GitHuba — w Microsoft 365 Copilot zwraca on błąd `403`, zobacz [`RESEARCH.md`](RESEARCH.md)).
2. Otwórz [`PROMPT.md`](PROMPT.md) (Wariant 0), załącz `index.html` przez spinacz i wklej prompt ze swoim tematem/notatkami.
3. Pobierz wygenerowany plik `.html` (w Copilocie od razu zobaczysz też podgląd na żywo) i otwórz dwuklikiem w przeglądarce.
4. Plan B na salę wykładową: naciśnij `Ctrl+P` / `Cmd+P` → **Zapisz jako PDF** (z zaznaczoną opcją *Grafika w tle*).

### Opcja B: VS Code + GitHub Copilot (darmowy dla studentów w GitHub Education Pack)
1. Sklonuj repo i otwórz folder w VS Code.
2. GitHub Copilot automatycznie wczyta [`.github/copilot-instructions.md`](.github/copilot-instructions.md).
3. W czacie Copilota (tryb Agent lub Edit) napisz, z jakich notatek/danych ma zbudować prezentację HTML zgodną z `WYTYCZNE.md`.

### Opcja C: Claude Code / Codex / Cursor / Gemini CLI
1. Sklonuj repo i uruchom swoje narzędzie w folderze projektu.
2. Agent automatycznie przeczyta `AGENTS.md` / `CLAUDE.md` oraz skill `.claude/skills/uew-prezentacja-html/SKILL.md`.
3. Podaj temat, źródła/notatki i czas wystąpienia — agent przygotuje plik HTML oraz przejdzie checklistę jakości.

---

## Plan rozwoju

- [x] Spisanie kompletnych wytycznych wizualnych i technicznych (`WYTYCZNE.md`)
- [x] Przygotowanie instrukcji pod Copilota, Claude Code, `AGENTS.md` i promptu do przeglądarki
- [x] Pierwszy test benchmarkowy zero-shot (Claude Sonnet 5.5) i wdrożenie wniosków (v2)
- [x] Wydzielenie gotowego silnika wizualnego i animacji (`engine/uew-slides.css`, `engine/uew-slides.js`) + wzorzec [`index.html`](index.html)
- [ ] Testy porównawcze modeli (Microsoft 365 Copilot, GitHub Copilot, Claude, ChatGPT, Gemini) na silniku `engine/`
- [ ] Publikacja podglądu [`index.html`](index.html) przez GitHub Pages
