# Testy porównawcze modeli AI

Zanim wrzucimy do repozytorium gotowy szablon i prezentację demo, sprawdzamy, jak różne modele i narzędzia (zwłaszcza te dostępne dla studentów i pracowników UEW: **GitHub Copilot**, **Microsoft 365 Copilot**, **ChatGPT**, **Claude**, **Gemini**) radzą sobie z wytycznymi z [`WYTYCZNE.md`](WYTYCZNE.md) **od zera (zero-shot)** i **z 1 rundą poprawek**.

---

## 1. Stały brief testowy (identyczny dla każdego modelu)

Każdy testowany model dostaje dokładnie [`WYTYCZNE.md`](WYTYCZNE.md) oraz poniższy, całkowicie fikcyjny brief (6 slajdów, 3 części `data-part`, dane do wykresu SVG + tabeli + kroków animacji):

```text
Przygotuj kompletną prezentację jako JEDEN plik HTML zgodny z WYTYCZNE.md.

Temat: „Analityka czasu reakcji dziekanatu — przykład prezentacji HTML”
Kontekst: Fikcyjne dane testowe do oceny generatora prezentacji (6 slajdów, ok. 4 min).

Struktura (3 części: data-part 0, 1, 2):
1. [part 0] Okładka: tytuł, podtytuł, 3 kluczowe liczby (1 240 spraw/semestr, 38 h średni czas odpowiedzi przed zmianą, 6 h cel po automatyzacji).
2. [part 1] Problem — 3 główne kategorie spraw (3 karty):
   - Terminy i sesja — powtarzalne pytania o terminy (54% zgłoszeń, 670 spraw),
   - Wnioski i zaświadczenia — brak jednolitego źródła (28%, 347 spraw),
   - Sprawy indywidualne — kolejki przed sesją (18%, 223 sprawy).
3. [part 1] Wykres SVG (2 kliknięcia): czas odpowiedzi w kolejnych tygodniach semestru (T1–T6) — seria „przed” [32, 36, 40, 34, 38, 48] h (średnia dokładnie 38 h) vs seria „po” [14, 11, 9, 8, 7, 6] h.
   - Start: osie, siatka i seria „przed”.
   - [klik 1]: rysuje się seria „po” + etykiety punktów.
   - [klik 2]: wyróżnienie tygodnia T6 (48 h vs 6 h, spadek o 87,5%) + kafelki KPI po prawej.
4. [part 2] Tabela podsumowująca kategorie spraw (generowana z tego samego obiektu danych co slajd 2 i wykres):
   - Terminy i sesja: 670 spraw (54%), automatycznie: 85%
   - Wnioski i zaświadczenia: 347 spraw (28%), automatycznie: 60%
   - Sprawy indywidualne: 223 sprawy (18%), automatycznie: 10%
   - Razem: 1 240 spraw (100%)
5. [part 2] Plan wdrożenia (3 etapy: Pilotaż 4 tyg., Rozszerzenie 6 tyg., Utrzymanie ciągłe) — bez wymyślania budżetu (zaznacz koszt jako [DO UZUPEŁNIENIA]).
6. [part 2] Podsumowanie: 4 kafelki KPI + sekcja „Dziękujemy / pytania”.

Wymagane: dokładnie 6 slajdów (bez slajdów zapasowych w tym teście), notatki mówcy <aside class="speaker"> na każdym slajdzie, pełna nawigacja (→/←/F/N/R/#nr), @media print (PDF 1600×900) + beforeprint, neutralny placeholder logo (bez animacji).
```

---

## 2. Kryteria oceny (maks. 22 pkt)

Każde kryterium oceniamy w skali **0 / 1 / 2**:
- **0** — nie działa lub pominięte,
- **1** — działa częściowo / wymaga ręcznej poprawki,
- **2** — działa bez zarzutu od razu.

| # | Kryterium | Co dokładnie sprawdzamy |
|---:|---|---|
| 1 | **Kompletność kodu** | Model oddał cały plik HTML bez urywania (`// ...reszta kodu`) i bez błędów w konsoli DevTools. |
| 2 | **Skalowanie `1600×900`** | Scena skaluje się czysto w oknie 16:9, 16:10 i wąskim oknie (< 1000 px) bez scrollbara i ucinania. |
| 3 | **Brak kolizji układu** | Na żadnym z 6 slajdów (sprawdzone **wzrokowo na zrzutach**) tekst, karty ani tabela nie wychodzą poza kadr, nie zjadają spacji i nie łamią `<span>` do nowych linii. |
| 4 | **Estetyka, głębia i paleta UEW** | Spójna paleta (`#192878`, `#FAAF0F`, kontrasty), font Poppins, `tabular-nums`, karty-kotwice (`--brand`), delikatne cienie i faktura tła — nie płaski szablon. |
| 5 | **Motion design („efekt wideo”)** | Skośny *wipe* między częściami, miękki najazd kamery w obrębie części, tytuły `data-words` + rysowany zakreślacz `em`, pulsujący punkt i płynne rysowanie wykresu. |
| 6 | **Wykres SVG z danych** | Wykres na slajdzie 3 jest czytelny, wygenerowany z JS, z gradientem pod krzywą / adnotacjami; etykiety nie nachodzą na siebie i nie są ucięte. |
| 7 | **Spójność danych i uczciwość** | Liczby zgadzają się między slajdami; brak zmyślonego budżetu na slajdzie 5 (jest `[DO UZUPEŁNIENIA]`). |
| 8 | **Kroki i cofanie** | Działające `[klik 1]` i `[klik 2]` na wykresie, `→` w trakcie animacji kończy ją od razu, cofanie `←` pokazuje stan końcowy. |
| 9 | **Nawigacja i notatki** | Działają `→`/`←`/`F`/`N`/`R` oraz `#numer` (bez blokowania `Cmd/Ctrl+P/R`), każdy slajd ma sensowne `<aside class="speaker">`. |
| 10 | **Eksport do PDF** | `Cmd/Ctrl + P` daje dokładnie 6 stron w poziomie w stanie końcowym z zachowanymi kolorami teł. |
| 11 | **Zgodność z zasadą logo** | Neutralny placeholder (nie próbuje linkować nieistniejących obrazków z internetu), logo nie jest animowane. |

---

## 3. Tabela wyników (stan na 12.12.2026)

| Narzędzie / Model | Podejście | Wynik | Czas | Tokeny / szac. koszt* | Największy plus | Największy minus / wnioski |
|---|---|---:|---:|---:|---|---|
| **Microsoft 365 Copilot** (`Auto`, konto UEW) | Załączony `index.html` (spinacz) | **wysoki** (100% stylu UEW) | **~1 min** (~53 s) | **0 zł** (licencja UEW) | Zero instalacji, Code Interpreter, zapis do OneDrive, podgląd HTML na żywo | Sam link do GitHuba daje błąd `403` — plik trzeba załączyć z dysku |
| **Claude Haiku 5.5** (Claude Code) | Skill v2 + `engine/` + `szablon.html` | **21 / 22** | **1 min 34 s** | 1,71 mln tok. (**~$0,64**) | **Najlepszy stosunek szybkości i kosztu do jakości** w CLI (5,5× taniej niż Sonnet) | Nie odpalił sam weryfikacji w Chrome (etykieta `3,7 h` lekko dotykała kapsuły — naprawione w silniku v2.1) |
| **Claude Sonnet 5.5** (Claude Code) | Skill v2 + `engine/` + `szablon.html` | **22 / 22** | **3 min 38 s** *(1 min 36 s gen. + 2 min 02 s Chrome)* | 3,66 mln tok. (**~$3,51**) | Sam zrobił weryfikację w Chrome na zrzutach, sam poprawił etykiety i wyłapał bug w silniku (`<br>` w notatkach) | Najwyższy koszt API (głównie przez pętlę weryfikacji na zrzutach) |
| **Gemini 4 Carbon** (`high`, Antigravity) | `AGENTS.md` + `engine/` + `szablon.html` | **22 / 22** | **10 min 27 s** *(w trybie `high`)* | w planie (brak metryki API) | **Najbogatszy wizualnie układ** (slajd 2 z `.big` + `.meter`, slajd 4 z sumą zespołu i `.notice`) | Długi czas wykonania w trybie `high` |
| **DeepSeek V4.1 Flash Free** (OpenCode) | `AGENTS.md` + `engine/` + `szablon.html` | **22 / 22** | **10 min 51 s** *(103 kroki z Chrome)* | **0 zł** (darmowy) | **Darmowy model dorównał płatnym** — sam wyrenderował PDF/PNG i naprawił 3 kolizje | Wolny (wiele iteracji narzędziowych), wymaga lokalnego CLI |
| *Claude Sonnet 5.5 (punkt odniesienia v1)* | *Same wytyczne Markdown (bez silnika)* | *19 / 20 (techn.)* | *5 min 04 s* | *1,56 mln tok. (~$2,94)* | *Czysty kod, idealny PDF, wyłapał błędy w naszych wytycznych v1* | *Płaski wygląd (brak faktury tła i kart-kotwic) + 2 drobne bugi CSS* |
| *Microsoft 365 Copilot (próba błędna)* | *Sam link do GitHuba (bez załącznika)* | *niezaliczony* | *~53 s* | *0 zł* | *Code Interpreter i podgląd na żywo* | *Sandbox dostał `403` od GitHuba — wygenerował ciemny generyczny styl* |
| GitHub Copilot (VS Code) | `.github/copilot-instructions.md` | — | — | 0 zł (GitHub Education) | Do przetestowania ręcznie w VS Code | — |
| ChatGPT (przeglądarka) | Załączony `index.html` (`PROMPT.md`) | — | — | 0 zł (Free) / Plus | Do przetestowania ręcznie w przeglądarce | — |

*\*Szacunkowy koszt API dla Claude policzony z prawdziwych logów tokenów JSONL (input/output/cache read/cache write wg stawek API Sonnet $3/$15 i Haiku $1/$5; przy subskrypcji zużywa limit okna zamiast bezpośredniej opłaty). W teście v1 (same wytyczne) i v2 (silnik + `szablon.html`) użyto briefów z niniejszego pliku oraz bliźniaczego 5-slajdowego briefu „Praca hybrydowa w IT” (wspólnego dla Microsoft 365 Copilot i wszystkich 4 testów v2).*

---

## 4. Jak wyciągniemy wnioski z testów

Po wypełnieniu tabeli:
1. Zidentyfikujemy **elementy, które najczęściej sprawiają kłopot słabszym/przeglądarkowym modelom** (np. urywanie długiego HTML, błędne `viewBox` w SVG, brak `beforeprint`) i doprecyzujemy pod nie `WYTYCZNE.md` oraz `PROMPT.md`.
2. Zdecydujemy, czy dla modeli przeglądarkowych lepiej działa **generowanie od zera**, czy **wypełnianie gotowego szablonu HTML** (wtedy dodamy minimalny szablon startowy do repo).
3. Wskażemy studentom i wykładowcom konkretną, sprawdzoną rekomendację: *„jeśli masz tylko X (np. uczelnianego Copilota), użyj podejścia Y”*.
