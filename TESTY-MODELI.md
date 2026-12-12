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

## 3. Tabela wyników

| Narzędzie / Model | Tryb | Wersja / podejście | Data testu | Wynik | Liczba rund poprawek | Największy plus | Największy minus / wnioski |
|---|---|---|---:|---:|---:|---|---|
| Claude Sonnet 5.5 | Claude Code (CLI)* | v1 — same wytyczne (20 pkt) | 2026-12-12 | **19 / 20** (techn.) | 0 | Czysty kod, idealny PDF, sam wyłapał błąd CSS i niespójność danych w briefie | Wizualnie zbyt „płaski” (prosty *wipe*, brak faktury tła i kart-kotwic); 2 drobne bugi CSS |
| Microsoft 365 Copilot (Auto) | Przeglądarka (konto UEW) | sam link do GitHuba (bez załącznika) | 2026-12-12 | **niezaliczony** (styl) | 0 | Wbudowany Code Interpreter, zapis do OneDrive i podgląd HTML na żywo | **GitHub zwrócił 403** w sandboxie Copilota — nie odczytał wytycznych ani szablonu; wygenerował generyczny ciemny szablon |
| Microsoft 365 Copilot (Auto) | Przeglądarka (konto UEW) | **załączony `index.html` (silnik UEW)** | 2026-12-12 | **sukces wizualny!** | 0 | **100% naszego wyglądu UEW w 1 kroku** (paleta, karta „Plan wystąpienia”, KPI, wzór tła, wykres, podgląd na żywo w Copilocie) | Wykrył błąd `history.replaceState` + CSP Google Fonts w `iframe` podglądu Copilota (naprawione w silniku v2.1) |
| GitHub Copilot (GPT-4o / GPT-5) | VS Code | v2 (22 pkt) | — | — | — | — | — |
| GitHub Copilot (Claude Sonnet) | VS Code | v2 (22 pkt) | — | — | — | — | — |
| Claude Code (Sonnet / Opus) | Terminal / IDE | v2 (22 pkt) | — | — | — | — | — |
| ChatGPT | Przeglądarka | v2 (22 pkt) | — | — | — | — | — |
| Gemini | Przeglądarka / CLI | v2 (22 pkt) | — | — | — | — | — |

*\*Uwaga metodologiczna (test v1): sesja testowa wystartowała w katalogu nadrzędnym z podobnymi konwencjami slajdów w `AGENTS.md`, choć model nie otwierał żadnych plików spoza repo testowego. Kolejne testy v2 uruchamiamy bezpośrednio z katalogu `UEW-prezentacje-html-ai`.*

---

## 4. Jak wyciągniemy wnioski z testów

Po wypełnieniu tabeli:
1. Zidentyfikujemy **elementy, które najczęściej sprawiają kłopot słabszym/przeglądarkowym modelom** (np. urywanie długiego HTML, błędne `viewBox` w SVG, brak `beforeprint`) i doprecyzujemy pod nie `WYTYCZNE.md` oraz `PROMPT.md`.
2. Zdecydujemy, czy dla modeli przeglądarkowych lepiej działa **generowanie od zera**, czy **wypełnianie gotowego szablonu HTML** (wtedy dodamy minimalny szablon startowy do repo).
3. Wskażemy studentom i wykładowcom konkretną, sprawdzoną rekomendację: *„jeśli masz tylko X (np. uczelnianego Copilota), użyj podejścia Y”*.
