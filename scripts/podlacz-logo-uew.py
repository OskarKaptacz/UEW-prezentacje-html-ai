#!/usr/bin/env python3
"""Podłącza lokalnie oficjalne pliki logo i wzoru UEW z pobranej paczki UEW.zip.

Nie pobiera nic wbrew zabezpieczeniom strony i nie commit-uje plików do repo
(assets/uew-* jest w .gitignore).

Użycie:
  python3 scripts/podlacz-logo-uew.py                  # szuka ~/Downloads/UEW.zip
  python3 scripts/podlacz-logo-uew.py /sciezka/UEW.zip
"""
from pathlib import Path
import shutil
import sys
import zipfile

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
OFFICIAL_URL = "https://uew.pl/wp-content/uploads/2024/03/UEW.zip"
PAGE_URL = "https://uew.pl/materialy-do-pobrania/"


def find_zip(arg: str | None) -> Path | None:
    if arg:
        p = Path(arg).expanduser()
        return p if p.is_file() else None
    candidates = [
        Path.home() / "Downloads" / "UEW.zip",
        Path.home() / "Pobrane" / "UEW.zip",
        ROOT / "UEW.zip",
    ]
    for c in candidates:
        if c.is_file():
            return c
    # Szukaj też wariantów typu "UEW (1).zip" w ~/Downloads
    dl = Path.home() / "Downloads"
    if dl.is_dir():
        matches = sorted(dl.glob("UEW*.zip"), key=lambda x: x.stat().st_mtime, reverse=True)
        if matches:
            return matches[0]
    return None


def score_entry(name: str, kind: str) -> int:
    low = name.lower()
    if "__macosx" in low or not low.endswith(".svg"):
        return -1
    score = 0
    if kind == "pattern":
        if any(k in low for k in ("pattern", "wzor", "wzór", "tlo", "tło")):
            score += 50
        else:
            return -1
        if "rgb" in low or "kolor" in low or "niebiesk" in low:
            score += 10
        return score

    if kind == "logo-white":
        if not any(k in low for k in ("bial", "biał", "white", "kontra", "inwers")):
            return -1
        if any(k in low for k in ("pattern", "wzor", "sygnet", "godlo", "godło")):
            return -1
        score += 30
        if "poziom" in low or "horiz" in low:
            score += 20
        if "_pl" in low or "pl_" in low or "polsk" in low:
            score += 10
        if "rgb" in low:
            score += 10
        return score

    if kind == "logo":
        if any(k in low for k in ("pattern", "wzor", "wzór", "sygnet", "godlo", "godło", "bial", "biał", "white", "mono", "czarn", "black", "kontra", "inwers", "en_", "_en", "ang")):
            return -1
        score += 30
        if "logo" in low or "uew" in low:
            score += 10
        if "poziom" in low or "horiz" in low:
            score += 25
        if "podstaw" in low or "kolor" in low or "rgb" in low:
            score += 15
        if "_pl" in low or "pl_" in low:
            score += 10
        return score

    return -1


def pick_best(names: list[str], kind: str) -> str | None:
    scored = [(score_entry(n, kind), n) for n in names]
    scored = [x for x in scored if x[0] >= 0]
    if not scored:
        return None
    scored.sort(key=lambda x: (-x[0], len(x[1])))
    return scored[0][1]


def main() -> None:
    zpath = find_zip(sys.argv[1] if len(sys.argv) > 1 else None)
    if not zpath:
        print("Nie znaleziono pliku UEW.zip w ~/Downloads ani w katalogu repo.")
        print("1. Pobierz oficjalną paczkę w przeglądarce:")
        print(f"   {OFFICIAL_URL}")
        print(f"   (strona główna: {PAGE_URL})")
        print("2. Uruchom ten skrypt ponownie:")
        print("   python3 scripts/podlacz-logo-uew.py")
        raise SystemExit(1)

    ASSETS.mkdir(parents=True, exist_ok=True)
    print(f"Otwieram paczkę: {zpath}")

    with zipfile.ZipFile(zpath) as zf:
        names = [n for n in zf.namelist() if not n.endswith("/")]
        targets = [
            ("logo", ASSETS / "uew-logo.svg"),
            ("logo-white", ASSETS / "uew-logo-biale.svg"),
            ("pattern", ASSETS / "uew-pattern.svg"),
        ]
        installed = 0
        for kind, dst in targets:
            match = pick_best(names, kind)
            if match:
                with zf.open(match) as src_f, open(dst, "wb") as dst_f:
                    shutil.copyfileobj(src_f, dst_f)
                print(f"  [OK] {dst.relative_to(ROOT)}  <-  {match}")
                installed += 1
            else:
                print(f"  [--] Nie znaleziono wariantu SVG dla: {kind}")

        if installed == 0:
            svgs = [n for n in names if n.lower().endswith(".svg") and "__macosx" not in n.lower()]
            print("\nNie udało się dopasować nazw automatycznie. Znalezione pliki .svg w paczce:")
            for s in svgs[:25]:
                print("  -", s)
            print("Skopiuj wybrane pliki ręcznie jako assets/uew-logo.svg i assets/uew-pattern.svg.")
            raise SystemExit(2)

    print("\nGotowe! Pliki assets/uew-*.svg są w .gitignore (nie trafią na GitHuba).")
    print("Silnik engine/uew-slides.js wykryje je automatycznie przy otwarciu prezentacji.")


if __name__ == "__main__":
    main()
