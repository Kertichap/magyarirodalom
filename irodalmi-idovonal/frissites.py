#!/usr/bin/env python3
"""Irodalmi idővonal – adatfrissítő.

Használat:  python3 frissites.py   (a site mappájában, vagy bárhonnan)

1. Ellenőrzi az adatok/korstilusok/ és az adatok/bejegyzesek/ mappa összes .json fájlját.
2. Újraírja az adatok/manifest.json fájlt (a korstílusok és bejegyzések listája).
3. Elkészíti az adatok/adatok.js csomagot, hogy az oldal szerver nélkül,
   dupla kattintással megnyitva is működjön.
"""
import json
import re
import sys
from pathlib import Path

ALAP = Path(__file__).resolve().parent
ADATOK = ALAP / "adatok"
BEJ = ADATOK / "bejegyzesek"
KOR = ADATOK / "korstilusok"
KOR_KOTELEZO = ["nev", "szin", "idoszak", "tartalom", "szerkeszto"]
KOTELEZO = ["cim", "ikon", "oldal", "korstilus", "ido", "tartalom", "szerkeszto"]
DATUM = re.compile(r"^-?\d{1,4}(-\d{2}(-\d{2})?)?$")


def datum_ok(s):
    return isinstance(s, str) and DATUM.match(s.strip()) is not None


def ellenoriz(nev, d, kulcsok):
    hibak = []
    for m in KOTELEZO:
        if m not in d or d[m] in ("", None, []):
            hibak.append(f"hiányzó mező: {m}")
    if d.get("oldal") not in (None, "magyar", "vilag"):
        hibak.append('az "oldal" értéke "magyar" vagy "vilag" legyen')
    ks = d.get("korstilus")
    for k in (ks if isinstance(ks, list) else str(ks or "").split("-")):
        if k and k not in kulcsok:
            hibak.append(f'ismeretlen korstílus: "{k}" (lásd az adatok/korstilusok/ mappát)')
    ido = d.get("ido")
    if isinstance(ido, dict):
        if not datum_ok(ido.get("tol", "")):
            hibak.append('az "ido.tol" formátuma ÉÉÉÉ, ÉÉÉÉ-HH vagy ÉÉÉÉ-HH-NN legyen')
        if "ig" in ido and not datum_ok(ido["ig"]):
            hibak.append('az "ido.ig" formátuma ÉÉÉÉ, ÉÉÉÉ-HH vagy ÉÉÉÉ-HH-NN legyen')
    elif ido is not None and not datum_ok(ido):
        hibak.append('az "ido" formátuma ÉÉÉÉ, ÉÉÉÉ-HH, ÉÉÉÉ-HH-NN vagy {"tol": ..., "ig": ...} legyen')
    return hibak


def main():
    # Korstílusok: egy fájl = egy korstílus; a fájlnév a kulcs (pl. romantika.json → "romantika").
    korstilusok, korFajlok, hibas = [], [], 0
    for p in sorted(KOR.glob("*.json")):
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            print(f"HIBA  korstilusok/{p.name}: nem érvényes JSON ({e})"); hibas += 1; continue
        hiany = [m for m in KOR_KOTELEZO if not d.get(m)]
        if hiany:
            print(f"HIBA  korstilusok/{p.name}: hiányzó mező: {', '.join(hiany)}"); hibas += 1; continue
        d["kulcs"] = p.stem
        korstilusok.append(d)
        korFajlok.append(f"korstilusok/{p.name}")
    kulcsok = {k["kulcs"] for k in korstilusok}
    fajlok, bejegyzesek = [], []
    for p in sorted(BEJ.glob("*.json")):
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            print(f"HIBA  {p.name}: nem érvényes JSON ({e})")
            hibas += 1
            continue
        hibak = ellenoriz(p.name, d, kulcsok)
        if hibak:
            hibas += 1
            for h in hibak:
                print(f"HIBA  {p.name}: {h}")
            continue
        rel = f"bejegyzesek/{p.name}"
        fajlok.append(rel)
        d["_fajl"] = rel
        bejegyzesek.append(d)

    (ADATOK / "manifest.json").write_text(
        json.dumps({"korstilusok": korFajlok, "bejegyzesek": fajlok}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    csomag = {"korstilusok": korstilusok, "bejegyzesek": bejegyzesek}
    (ADATOK / "adatok.js").write_text(
        "/* Automatikusan készült a frissites.py szkripttel. Ne szerkeszd kézzel. */\n"
        "window.IDOVONAL_ADATOK = " + json.dumps(csomag, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"Kész: {len(korstilusok)} korstílus és {len(fajlok)} bejegyzés a listában" + (f", {hibas} hibás fájl kimaradt." if hibas else "."))
    return 1 if hibas else 0


if __name__ == "__main__":
    sys.exit(main())
