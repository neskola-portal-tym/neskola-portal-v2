# Portál výsledků náborové hry IT NeŠkoly (v2)

Funkční portál s výsledky náborové hry: **Payload CMS 3 + Next.js + Postgres (Neon)**.
Všechna data jsou fiktivní. Žádný žebříček jednotlivců.

| Kdo | Kde | Přístup | Vidí |
|---|---|---|---|
| Student | `/v/<token>` | osobní odkaz, bez hesla | svůj výsledek, vysvětlení kompetencí, srovnání s průměrem, odznaky, tipy a další krok |
| Učitel | `/ucitel` | e-mail + heslo | souhrny svých tříd (od 5 hráčů), graf pásem, profil třídy, doporučení, zpráva pro třídu, FAQ |
| Tým IT NeŠkoly | `/tym`, `/admin`, `/knihovna` | e-mail + heslo, role `tym` | vše + hledání hráčů, export souhrnů do CSV, náhled „Zobrazit“ a knihovna komponent (vzhled portálu) |

## Živá ukázka

**Odkaz:** [neskola-portal-v2.vercel.app](https://neskola-portal-v2.vercel.app) (běží s `DEMO_MODE=true`, všechna data jsou vymyšlená)

Přihlášení přes demo účty (viz [Demo účty](#demo-účty)), heslo předáme v odevzdání.

### Prezentace a case study

| | Zobrazit | Stáhnout |
|---|---|---|
| **Case study** (celý postup, problémy, rizika, oproti betě) | [neskola-portal-v2.vercel.app/case-study](https://neskola-portal-v2.vercel.app/case-study) | [public/case-study](public/case-study) |
| **Prezentace** (18 slidů) | [docs/prezentace.pdf](docs/prezentace.pdf) | [stáhnout PDF](https://github.com/neskola-portal-tym/neskola-portal-v2/raw/main/docs/prezentace.pdf) |

### Jak to vypadá

| Student na mobilu | Student na počítači |
|---|---|
| <img src="docs/screenshots/student-mobil.png" width="260" alt="Výsledek studenta na mobilu: zelená úvodní plocha, velký kruh s nejsilnější dovedností a karty dalších dovedností"> | <img src="docs/screenshots/student.png" width="520" alt="Výsledek studenta na počítači"> |

| Učitel: moje třídy | Učitel: souhrn třídy |
|---|---|
| <img src="docs/screenshots/ucitel.png" width="400" alt="Přehled tříd učitele"> | <img src="docs/screenshots/trida.png" width="400" alt="Souhrn třídy: počty v pásmech, dovednosti a profil třídy"> |

| Tým IT NeŠkoly | Knihovna komponent (jen tým) |
|---|---|
| <img src="docs/screenshots/tym.png" width="400" alt="Přehled náboru pro tým"> | <img src="docs/screenshots/knihovna.png" width="400" alt="Knihovna komponent portálu"> |

| Úvodní stránka | Přihlášení |
|---|---|
| <img src="docs/screenshots/domov.png" width="400" alt="Úvodní stránka"> | <img src="docs/screenshots/prihlaseni.png" width="400" alt="Přihlášení s demo účty"> |

Snímky jsou z lokálního běhu s vymyšlenými daty (`pnpm seed`).

## Spuštění od nuly (5 příkazů)

Potřebuješ Node 22 nebo 24, pnpm a databázi Postgres (např. zdarma na neon.tech).
Nejdřív zkopíruj `.env.example` jako `.env` a vyplň hodnoty (viz níže). Soubor `.env` je v `.gitignore` a do gitu nepatří.

```bash
pnpm install
pnpm migrate
pnpm seed
pnpm test
pnpm dev
```

Pak otevři http://localhost:3000.

## Proměnné prostředí (`.env`)

| Proměnná | Co do ní patří |
|---|---|
| `DATABASE_URL` | adresa databáze, u Neonu ta s `-pooler` |
| `DATABASE_URL_UNPOOLED` | stejná adresa bez `-pooler` (pro migrace); může zůstat prázdná |
| `PAYLOAD_SECRET` | libovolný dlouhý náhodný text |
| `PUBLIC_URL` | veřejná adresa webu, lokálně `http://localhost:3000` |
| `DEMO_MODE` | `true` = lišta SIMULACE nahoře, náhled „Zobrazit“ u hráče a demo účty na přihlášení; `false` = vypnuto |
| `MIN_HRACU_SOUHRN` | od kolika hráčů se ukáže souhrn třídy (výchozí 5) |
| `DEMO_HESLO` | heslo pro demo účty, které vytvoří `pnpm seed` |
| `SEED_PREPSAT_TEXTY` | volitelné, `true` = seed přepíše texty upravené v administraci výchozími (jinak je nechá být) |
| `SEED_RESET_HESLA` | volitelné, `true` = seed nastaví demo účtům znovu heslo z `DEMO_HESLO` |

## Demo účty

Vytvoří je `pnpm seed`. Heslo je hodnota `DEMO_HESLO` z `.env`.

| E-mail | Role | Co uvidí |
|---|---|---|
| `tym@demo.test` | tým | přehled náboru, `/admin`, „Zobrazit jako“ |
| `ucitel.javorova@demo.test` | učitel | SŠ Javorová: 3.A a 4.B (4.B má jen 4 hráče → „málo dat“) |
| `ucitel.ulesa@demo.test` | učitel | Gymnázium U Lesa: 2.C |

Pohled studenta: přihlas se jako tým, na `/tym` najdi hráče (filtr „Najít hráče“) a klikni na **Zobrazit hráče**. Pohled učitele otevřeš v horní navigaci v nabídce **Zobrazit jako**.

## Příkazy

| Příkaz | Co dělá |
|---|---|
| `pnpm dev` | spustí aplikaci pro vývoj |
| `pnpm build` / `pnpm start` | produkční build a spuštění |
| `pnpm migrate` | použije migrace ze `src/migrations` na databázi |
| `pnpm seed` | fiktivní data (42 hráčů, 2 školy, 4 třídy, veřejnost), texty, pásma, demo účty; jde spustit opakovaně |
| `pnpm test` | testy oprávnění, tokenu, souhrnů, rozložení pásem, odznaků a endpointu (Vitest, 31 testů v 6 souborech, proti databázi) |

## Ochrana soukromí (pravidla ze zadání)

- Učitel nevidí jména ani výsledky jednotlivých žáků, jen souhrny třídy od 5 hráčů (`MIN_HRACU_SOUHRN`). Pod prahem je „Málo dat“ bez jediného čísla.
- Souhrn celé školy se neukáže, pokud by se z rozdílu školy a tříd dalo dopočítat výsledky malé třídy.
- Graf pásem u třídy ukazuje jen počty žáků v pásmech. Nikdy jména, ID ani pořadí.
- Žádný žebříček: pásma i odznaky se dávají podle vlastního skóre, ne podle srovnání s ostatními.
- Stránka studenta je dostupná jen přes tajný token v odkazu, neindexuje se a neposílá odkaz dál v hlavičce Referer.

## Co se děje, když hráč nedohraje (bonus)

Cíl: aby hru dohrálo co nejvíc hráčů a přihlásili se na bootcamp, **aniž by se porušilo soukromí**.

- **Student, který nedohrál:** dostane místo výsledku upozornění, co mu ještě chybí, a výzvu hru dohrát.
- **Učitel:** vidí jen počet nedohraných žáků, ne kdo to je. U třídy najde hotovou zprávu pro celou třídu, kterou jedním kliknutím zkopíruje a pošle (odkaz na hru se nastaví v `src/lib/kontakt.ts`, `HRA_ODKAZ`).
- **Tým:** v kartě „Najít hráče“ vyfiltruje stav „Hru nedohráli“ a u hráče vydá **Nový odkaz**, který pošle škole. V souhrnu „Podle škol a tříd“ vidí, kde je nedohraných nejvíc.

## Odznaky

Student, který hru dohrál, dostane odznaky za vlastní výsledek: pět odznaků za kompetence (skóre aspoň v nejvyšším pásmu, výchozí 85 %) a odznak „Dotaženo do konce“. Student si může zkopírovat shrnutí a použít ho při přihlášce na bootcamp. Pravidla jsou v `src/lib/odznaky.ts` a mají test.

## Endpointy souhrnů

`GET /api/souhrny/trida/:id` (přihlášený učitel nebo tým)

- `401` nepřihlášený · `403` cizí třída
- `200 { "stav": "malo-dat" }` pod prahem, bez jediného čísla
- `200 { "stav": "ok", "pocetHracu", "pocetDohralo", "celkem", "kompetence", "odpadani" }` (`odpadani` = kolik hráčů dokončilo který akt)

`GET /api/souhrny/skola/:id` (přihlášený učitel své školy nebo tým)

- `401` nepřihlášený · `403` cizí škola
- `200 { "stav": "malo-dat", "duvod": "malo-hracu" | "dopocitani" }` bez čísel
- `200 { "stav": "ok", "pocetHracu", "pocetDohralo", "celkem", "kompetence", "prumerSkol" }`

## Adresy pohledů

| Pohled | Adresa |
| --- | --- |
| Student | `/v/<token>` |
| Učitel | `/ucitel` (přehled) a `/ucitel/<skola>/<trida>`, např. `/ucitel/javorova/3a` |
| Tým | `/tym`, správa obsahu `/admin` |

Nový odkaz pro studenta vydá tým na stránce `/tym`: v kartě „Najít hráče“ klikni u hráče na **Nový odkaz**. Starý odkaz tím přestane platit. Tabulku souhrnů po školách a třídách (bez osobních odkazů) stáhneš tlačítkem **Stáhnout tabulku (CSV)**.

## Nasazení (Vercel nebo Railway)

1. Nahraj repozitář na GitHub a založ projekt na Vercelu nebo Railway.
2. Nastav proměnné `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `PAYLOAD_SECRET`, `PUBLIC_URL`, `DEMO_MODE=true`, `MIN_HRACU_SOUHRN=5`.
3. Na databázi jednou spusť `pnpm migrate` a `pnpm seed` (lokálně s produkční `DATABASE_URL` v `.env`).

**Pozor na živé databázi:** nespouštěj seed s `SEED_PREPSAT_TEXTY=true` ani `SEED_RESET_HESLA=true`. Přepsaly by texty upravené v administraci a změněná hesla. Obyčejné `pnpm seed` je bezpečné.

## Jak je to postavené

- Datový model a důvody rozdělení: [SCHEMA.md](./SCHEMA.md)
- Oprávnění hlídá server: `src/access/` (kolekce) a `src/lib/data.ts` (stránky a souhrny)
- Stránky: `src/app/(frontend)/` · endpoint: `src/endpoints/souhrny.ts` · import dat: `src/import/`
