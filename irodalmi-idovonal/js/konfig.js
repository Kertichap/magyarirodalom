/* Irodalmi idővonal – beállítások.
   Minden fájl a közös window.Idovonal névtérbe ír, így build lépés nélkül,
   dupla kattintással megnyitva is működik (ES modulok file:// alatt nem futnak). */
window.Idovonal = window.Idovonal || {};

Idovonal.konfig = {
  // Két részre osztott időskála. "arany": milyen sűrítéssel látszik a szakasz (1 = teljes részletesség).
  // A fő rész (1000–2000) részletes; az antikvitás (Kr. e. 1000 – 1000) sűrítve, balról belóg.
  szakaszok: [
    { tol: -1000, ig: 1000, arany: 0.12, nev: 'Antikvitás és kora középkor' },
    { tol: 1000, ig: 2000, arany: 1 }
  ],
  vege: 2000,                // ennél későbbi rész le van vágva
  alapNezet: [1000, 2000],   // az induló nézet (évek): ez tölti ki a képernyőt...
  belogas: 0.03,
  vizjelEv: 1060,            // a vízjel-cím ehhez az évhez van rögzítve az idővonalon
  vegMargo: 56,              // rövid margó (px) az idővonal két végén, hogy az évszám látsszon             // ...a képernyő bal szélén pedig ennyi (arány) belóg a sűrített részből
  minTartomany: 4,           // legnagyobb nagyítás: ennyi év fér a képernyőre

  // Megjelenés
  szinkodolas: true,         // true: a vonalak a korstílus színét kapják (adatok/korstilusok/)
  korsavok: true,            // true: kattintható korstílus-feliratok a tengely alatt
  semlegesSzin: '#2a2724',   // csak tartalék: ha nincs színkódolás vagy egy korstílusnak nincs színe. A korstílus-színek kizárólag az adatok/korstilusok/ fájlokban vannak.
  betu: '"Abhaya Libre", Georgia, "Times New Roman", serif',

  // Elhelyezés (px)
  savMagassag: 32,           // egy feliratos sor magassága
  jeloloMagassag: 9,         // egy felirat nélküli jelölősor magassága (zsúfolt nézetben)
  jeloloSorok: 3,            // legfeljebb ennyi jelölősor oldalanként
  oldalcimkeHelyFent: 62,    // a tengely és az első magyar sor közti hely (beosztások, oldalcím)
  oldalcimkeHelyLent: 84,    // a tengely és az első világirodalmi sor közti hely (évszámok, korstílusok, oldalcím)
  szelFent: 56,              // felső margó (vízjel-cím és kereső helye)
  szelLent: 72,              // alsó margó (lebegő menü helye)
  vizszintesRes: 16          // legalább ennyi hely két bejegyzés között egy sorban
};
