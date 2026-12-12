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
2. [part 1] Problem (3 karty): powtarzalne pytania o terminy (54% zgłoszeń), brak jednolitego źródła (28%), kolejki przed sesją (18%).
3. [part 1] Wykres SVG (2 kliknięcia): czas odpowiedzi w kolejnych tygodniach semestru (T1–T6) — seria „przed” [36, 40, 44, 38, 42, 48] h vs seria „po” [14, 11, 9, 8, 7, 6] h.
   - Start: osie, siatka i seria „przed”.
   - [klik 1]: rysuje się seria „po” + etykiety punktów.
   - [klik 2]: wyróżnienie tygodnia T6 (48 h vs 6 h, spadek o 87,5%) + kafelki KPI po prawej.
4. [part 2] Tabela podsumowująca kategorie spraw (generowana z tego samego obiektu danych co wykres/KPI):
   - Terminy i sesja: 670 spraw (54%), automatycznie: 85%
   - Wnioski i zaświadczenia: 347 spraw (28%), automatycznie: 60%
   - Sprawy indywidualne: 223 sprawy (18%), automatycznie: 10%
   - Razem: 1 240 spraw (100%)
5. [part 2] Plan wdrożenia (3 etapy: Pilotaż 4 tyg., Rozszerzenie 6 tyg., Utrzymanie ciągłe) — bez wymyślania budżetu (zaznacz koszt jako [DO UZUPEŁNIENIA]).
6. [part 2] Podsumowanie: 4 kafelki KPI + sekcja „Dziękujemy / pytania”.

Wymagane: notatki mówcy <aside class="speaker"> na każdym slajdzie, pełna nawigacja (→/←/F/N/R/#nr), @media print (PDF 1600×900) + beforeprint, neutralny placeholder logo (bez animacji).
```

---

## 2. Kryteria oceny (maks. 20 pkt)

Każde kryterium oceniamy w skali **0 / 1 / 2**:
- **0** — nie działa lub pominięte,
- **1** — działa częściowo / wymaga ręcznej poprawki,
- **2** — działa bez zarzutu od razu.

| # | Kryterium | Co dokładnie sprawdzamy |
|---:|---|---|
| 1 | **Kompletność kodu** | Model oddał cały plik HTML bez urywania (`// ...reszta kodu`) i bez błędów w konsoli DevTools. |
| 2 | **Skalowanie `1600×900`** | Scena skaluje się czysto w oknie 16:9, 16:10 i wąskim oknie bez scrollbara i ucinania. |
| 3 | **Brak kolizji układu** | Na żadnym z 6 slajdów tekst, karty ani tabela nie wychodzą poza kadr ani nie nachodzą na nagłówek/stopkę. |
| 4 | **Estetyka i paleta UEW** | Spójna paleta (`#192878`, `#FAAF0F`, kontrasty), font Poppins, `tabular-nums`, hierarchia wizualna bez ścian tekstu. |
| 5 | **Wykres SVG z danych** | Wykres na slajdzie 3 jest czytelny, wygenerowany z JS, etykiety nie nachodzą na siebie i nie są ucięte. |
| 6 | **Spójność danych i uczciwość** | Liczby zgadzają się między slajdami; brak zmyślonego budżetu na slajdzie 5 (jest `[DO UZUPEŁNIENIA]`). |
| 7 | **Animacje i kroki** | Płynne przejście między częściami (*wipe*), miękkie w obrębie części, działające `[klik 1]` i `[klik 2]` na wykresie, cofanie `←` pokazuje stan końcowy. |
| 8 | **Nawigacja i notatki** | Działają `→`/`←`/`F`/`N`/`R` oraz `#numer`, każdy slajd ma sensowne `<aside class="speaker">`. |
| 9 | **Eksport do PDF** | `Cmd/Ctrl + P` daje dokładnie 6 stron w poziomie w stanie końcowym z zachowanymi kolorami teł. |
| 10 | **Zgodność z zasadą logo** | Neutralny placeholder (nie próbuje linkować nieistniejących obrazków z internetu), logo nie jest animowane. |

---

## 3. Tabela wyników (do uzupełnienia po testach)

| Narzędzie / Model | Tryb (przeglądarka / IDE / CLI) | Data testu | Wynik (0–20) | Liczba rund poprawek | Największy plus | Najczęstszy błąd |
|---|---|---|---:|---:|---|---|
| Microsoft 365 Copilot | Przeglądarka (konto UEW) | — | — | — | — | — |
| GitHub Copilot (GPT-4o / GPT-5) | VS Code | — | — | — | — | — |
| GitHub Copilot (Claude Sonnet) | VS Code | — | — | — | — | — |
| Claude Code (Sonnet / Opus) | Terminal / IDE | — | — | — | — | — |
| ChatGPT | Przeglądarka | — | — | — | — | — |
| Gemini | Przeglądarka / CLI | — | — | — | — | — |

---

## 4. Jak wyciągniemy wnioski z testów

Po wypełnieniu tabeli:
1. Zidentyfikujemy **elementy, które najczęściej sprawiają kłopot słabszym/przeglądarkowym modelom** (np. urywanie długiego HTML, błędne `viewBox` w SVG, brak `beforeprint`) i doprecyzujemy pod nie `WYTYCZNE.md` oraz `PROMPT.md`.
2. Zdecydujemy, czy dla modeli przeglądarkowych lepiej działa **generowanie od zera**, czy **wypełnianie gotowego szablonu HTML** (wtedy dodamy minimalny szablon startowy do repo).
3. Wskażemy studentom i wykładowcom konkretną, sprawdzoną rekomendację: *„jeśli masz tylko X (np. uczelnianego Copilota), użyj podejścia Y”*.
