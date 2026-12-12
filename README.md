# UEW-prezentacje-html-ai

Wytyczne, prompty i skille dla narzędzi AI (**GitHub Copilot, Microsoft Copilot, Claude Code, ChatGPT, Cursor, Gemini**) do tworzenia nowoczesnych, spójnych wizualnie prezentacji jako **pojedynczego pliku HTML** (z animacjami, wykresami SVG generowanymi z danych, notatkami mówcy i eksportem do PDF) — dopasowanych kolorystycznie i typograficznie do identyfikacji wizualnej **Uniwersytetu Ekonomicznego we Wrocławiu (UEW)**.

> **Status projektu:** etap wytycznych i przygotowania do testów porównawczych modeli AI.
> Referencyjny szablon i prezentacja demo zostaną dodane po przetestowaniu, które modele (Copilot, Claude, ChatGPT, Gemini itd.) najlepiej realizują wytyczne z [`WYTYCZNE.md`](WYTYCZNE.md). Zobacz [`TESTY-MODELI.md`](TESTY-MODELI.md).

---

## Nota prawna i zasady użycia

- To jest **nieoficjalny, studencki projekt edukacyjny**, niepowiązany formalnie z władzami ani Biurem Komunikacji i Promocji UEW.
- **W tym repozytorium nie ma plików graficznych logo, sygnetu ani wzoru (patternu) UEW.** Znaki graficzne są własnością uczelni.
- Jeśli przygotowujesz prezentację na zajęcia UEW i chcesz dodać oficjalne logo/wzór:
  1. Pobierz aktualną paczkę z *Księgą identyfikacji wizualnej* bezpośrednio z oficjalnej strony uczelni: **https://uew.pl/materialy-do-pobrania/**.
  2. Zapisz pliki lokalnie w folderze `assets/` obok swojej prezentacji (np. `assets/uew-logo.svg`, `assets/uew-pattern.svg`).
  3. Pliki pasujące do `assets/uew-*` są wpisane w `.gitignore`, żeby przez przypadek nie trafiły do publicznego repozytorium.
- Krój pisma **Poppins** (dołączony w [`assets/fonts/`](assets/fonts/)) jest na otwartej licencji **SIL Open Font License (OFL)** ([`OFL.txt`](assets/fonts/OFL.txt)) — dzięki temu prezentacje działają w 100% offline.
- Kod i dokumentacja w tym repo są na licencji [MIT](LICENSE).

---

## Co znajduje się w repozytorium

| Plik | Dla kogo / do czego |
|---|---|
| [`WYTYCZNE.md`](WYTYCZNE.md) | **Główne źródło prawdy** — paleta kolorów UEW, typografia, scena `1600×900`, animacje, wykresy SVG, notatki mówcy, eksport PDF, checklista. |
| [`PROMPT.md`](PROMPT.md) | Gotowy prompt **„kopiuj–wklej”** do przeglądarkowego **Microsoft 365 Copilot**, **ChatGPT**, **Claude.ai** lub **Gemini** (bez terminala i gita). |
| [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | Instrukcje automatycznie czytane przez **GitHub Copilot** (VS Code i github.com). |
| [`.claude/skills/uew-prezentacja-html/SKILL.md`](.claude/skills/uew-prezentacja-html/SKILL.md) | Gotowy **skill dla Claude Code** (tworzenie prezentacji od notatek/briefu do sprawdzonego pliku HTML). |
| [`AGENTS.md`](AGENTS.md) i [`CLAUDE.md`](CLAUDE.md) | Punkty wejścia dla agentów AI (**Codex, Cursor, Gemini, Claude Code, Copilot**). |
| [`TESTY-MODELI.md`](TESTY-MODELI.md) | Zestaw testowy (stały brief + rubryka ocen) do porównania, który model AI radzi sobie najlepiej z tymi wytycznymi. |

---

## Jak zacząć (zależnie od tego, z czego korzystasz)

### Opcja A: Przeglądarka (Microsoft Copilot / ChatGPT / Claude.ai / Gemini) — bez instalacji
1. Otwórz [`PROMPT.md`](PROMPT.md) i skopiuj gotowy szablon promptu.
2. Wklej go do czatu razem z treścią [`WYTYCZNE.md`](WYTYCZNE.md) (albo załącz plik `WYTYCZNE.md`) i swoimi notatkami/danymi.
3. Zapisz wygenerowany kod jako `prezentacja.html` i otwórz dwuklikiem w przeglądarce.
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
- [x] Przygotowanie procedury testów modeli AI (`TESTY-MODELI.md`)
- [ ] Przeprowadzenie testów porównawczych modeli (Copilot / Claude / ChatGPT / Gemini) i wpisanie wyników
- [ ] Dodanie czystego szablonu startowego i prezentacji demo na podstawie wniosków z testów
- [ ] Publikacja podglądu demo przez GitHub Pages
