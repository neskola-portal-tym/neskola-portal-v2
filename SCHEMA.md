# SCHEMA.md – Portál výsledků náborové hry (v2)

> **Všechna data jsou fiktivní.** V repozitáři není žádné skutečné jméno, e-mail, herní ID ani screenshot e-mailu.
> Pole „z e-mailu“ vycházejí z e-mailu s výsledky (po odstranění jména, adresy a herního ID).
> Pole označená **předpoklad** v e-mailu nejsou, doplnila jsem je kvůli pohledům.

---

## 1. Data z e-mailu s výsledky (jeden hráč)

| Pole | Typ | Popis |
|---|---|---|
| `prezdivka` | text | oslovení (fiktivní) |
| `datumRegistrace` | datum | „Registrace“ |
| `datumDohrani` | datum / prázdné | „Dohráno“ (prázdné = nedohráno) |
| `dokonceno` | ano/ne | odvozeno z `datumDohrani` |
| `casHraniMin` | číslo | „Čistý čas hraní“ v minutách |
| `celkem.skore`, `celkem.percentil` | číslo | „Celkový výsledek“ |
| `kompetence.<klíč>.skore` | číslo 0–100 | skóre v % pro 5 kompetencí: `logicke` Logické myšlení, `reseni` Řešení problémů, `zodpovednost` Zodpovědnost, `uceni` Učení za běhu, `analyticke` Analytické myšlení |
| `kompetence.<klíč>.percentil` | číslo 1–99 | percentil |
| `ukoly.<úkol>` | číslo 0–100 / prázdné | výsledek úkolu v % (prázdné = úkol nehrál). Akt I: `vitriny, nahrobky, bludiste, sochy` · Akt II: `okna, svicky, krypta` · Akt III: `pismena, rytir, parkour, klenoty` |

„Hodnocení“ z e-mailu (Podprůměrný … Vynikající) se **neukládá**. Počítá se ze skóre podle pásem (viz bod 5) a ukazuje se jazykem silných stránek.

## 2. Doplněná pole (předpoklad)

| Pole | Typ | Proč |
|---|---|---|
| `token` | text, náhodný, 192 bitů | osobní odkaz studenta `/v/<token>`. **Není to ID hráče**, nedá se uhodnout |
| `skola` | odkaz na školu / prázdné | souhrny za školu |
| `trida` | odkaz na třídu / prázdné | souhrny za třídu, např. 3.A |
| `verejnost` | ano/ne | hráč mimo školu (bez školy a třídy) |
| `importKod` | text | fiktivní kód ze vstupních dat, jen aby seed šel spustit opakovaně |
| `sdilenoSUcitelem` | ano/ne | **bonus** (sdílení karty), v základní verzi se nepoužívá |

---

## 3. Kolekce v Payloadu

| Kolekce | Co obsahuje | Z prototypu v1 |
|---|---|---|
| `skoly` | `kod`, `nazev`, `mesto` | `skoly[]` v data.json |
| `tridy` | `nazev` (3.A), `skola`, `kod` (javorova-3a) | `trida` u hráče |
| `hraci` | `token`, `prezdivka`, `verejnost`, `skola`, `trida` | `hracId`, `prezdivka`, `skolaId`, `trida`, `verejnost` |
| `vysledky` | `hrac`, data, čas, `celkem`, `kompetence.*`, `ukoly.*` | stejná pole z data.json |
| `kompetence` | texty ke kompetencím: popis, silná stránka, tip, kroky, odkazy, obor | `KOMPETENCE`, `ZLEPSENI`, `OBORY` v data.js |
| `uzivatele` | účty učitelů a týmu: `email`, heslo, `role`, `skola`, `tridy` | simulace v role.js |
| global `dalsi-kroky` | odkaz na bootcamp, texty pro dohrané a nedohrané, **pásma** | texty v app.js, `pasmoSkore` v data.js |

## 4. Proč jsou data rozdělená takhle

**Hráč a výsledek jsou zvlášť.** Hráč je „kdo“ (přezdívka, třída, token), výsledek je „jak hrál“. Díky tomu můžu pustit tým k hráčům a nikoho jiného k výsledkům, a souhrny se počítají jen z kolekce `vysledky`.

**Škola a třída jsou samostatné kolekce.** Učitel je přiřazený k třídám. Server pak jednoduše filtruje „jen třídy, které učí“. Kdyby byla třída jen text u hráče, nešlo by to hlídat spolehlivě.

**Texty jsou v adminu, ne v kódu.** Tým IT NeŠkoly je upraví sám, bez programátora. Jsou bez osobních údajů, proto je smí číst kdokoli.

**Úkoly jsou skupina polí ve `vysledky`, ne vlastní kolekce.** Zadání kolekci pro úkoly nechce. Úkoly patří vždy k jednomu výsledku a jejich seznam se nemění (je v `src/lib/hra.ts`).

**Pásma jsou jedna sada v globalu `dalsi-kroky`.** Ve v1 byly dvě různé sady (percentily 35/65/90 a skóre 50/65/85). Teď platí jedna, podle **skóre**, protože skóre student vidí. Tým ji může změnit v adminu.

---

## 5. Pásma silných stránek (výchozí, upravitelná)

| Skóre od | Štítek |
|---|---|
| 85 % | Výjimečná silná stránka |
| 65 % | Silná stránka |
| 50 % | Dobrý základ |
| 0 % | Prostor k rozvoji |

## 6. Kdo co vidí (hlídá server, `src/access/`)

| | Tým | Učitel | Student (`/v/<token>`) | Nepřihlášený |
|---|---|---|---|---|
| `/admin` | ano | **ne** | ne | ne |
| `hraci` | vše | **nic** | jen svůj přes stránku | nic |
| `vysledky` | vše | **nic** (jen souhrny) | jen svůj přes stránku | nic |
| `tridy` | vše | jen své | ne | nic |
| `skoly` | vše | jen svou | ne | nic |
| `kompetence`, `dalsi-kroky` | vše | číst | číst | číst |
| `token` hráče | ano | ne | ne | ne |

## 7. Pravidla

- **Souhrn třídy až od 5 hráčů** (`MIN_HRACU_SOUHRN`). Pod prahem server vrací jen `{ "stav": "malo-dat" }`, žádná čísla.
- **Rozdíl dvou souhrnů nesmí prozradit jednotlivce.** Učitel vidí souhrny svých tříd a souhrn své školy. Souhrn školy se neukáže, když by „škola minus třídy se souhrnem“ dala 1 až `MIN_HRACU_SOUHRN − 1` hráčů (vrací `malo-dat` s důvodem `dopocitani`). Stejně se hlídá průměr všech škol: „všechny školy minus naše“ nesmí být malá skupina. Ověřuje to test `tests/int/skola.int.spec.ts`.
- **Žádný žebříček jednotlivců**, nikde, ani pro tým.
- **Neplatný token vrátí 404**, stejně jako neexistující stránka. Nesmí prozradit, jestli „skoro“ existuje.
- **Local API:** kód na serveru, který jedná za uživatele, volá Payload vždy s `overrideAccess: false` a `user`. Jinak by pravidla přeskočil.

---

## 8. Dataset (`src/import/data/fiktivni-data.json`)

42 hráčů · 2 školy · 4 třídy (3.A, 4.B, 2.C, 3.C) · 8 z veřejnosti · 8 nedohraných.
Třída **4.B má jen 4 hráče**, aby šlo ověřit, že se souhrn pod prahem neukáže.

## 9. Demo účty (vytvoří `pnpm seed`, heslo z `DEMO_HESLO`)

| E-mail | Role | Vidí |
|---|---|---|
| `tym@demo.test` | tým | vše + admin |
| `ucitel.javorova@demo.test` | učitel | SŠ Javorová, třídy 3.A a 4.B (4.B je pod prahem) |
| `ucitel.ulesa@demo.test` | učitel | Gymnázium U Lesa, třída 2.C |

## 10. Kde co je

| Soubor | Co dělá | Nahrazuje z v1 |
|---|---|---|
| `src/access/role.ts` | kdo je kdo: `jeTym`, `uciTridu`, `tridyUcitele` | `role.js` |
| `src/access/pravidla.ts` | pravidla pro kolekce: `jenTym`, `ctiTridy`, `adminJenTym` … | `Role.muze()` |
| `src/collections/*.ts`, `src/globals/DalsiKroky.ts` | struktura dat | `data.json` + konstanty v `data.js` |
| `src/lib/hra.ts` | pevná struktura hry: kompetence, akty, úkoly, práh | `KOMPETENCE`, `AKTY`, `PRAH_SOUHRNU` |
| `src/lib/data.ts` | načítání dat na serveru: `nactiHraceDleTokenu`, `souhrnTridy`, `nactiTridy`, `nactiSkoly`, `pasmoSkore` … | `data.js` (funkce) |
| `src/import/` | převod vstupních dat do databáze | `nactiHrace()` v `data.js` |
| `src/seed.ts` | `pnpm seed`: data, texty, pásma, demo účty | — |
| `src/endpoints/souhrny.ts` | `GET /api/souhrny/trida/:id`, `GET /api/souhrny/skola/:id` | — |
| `src/app/(frontend)/` | stránky `/v/<token>`, `/ucitel`, `/ucitel/<skola>/<trida>`, `/tym` (včetně nového odkazu pro studenta), `/prihlaseni` | `app.js` |
| `tests/int/*.int.spec.ts` | testy oprávnění, tokenu, souhrnů a endpointu (`pnpm test`) | — |
