# Portál výsledků náborové hry IT NeŠkoly (v2)

Funkční portál s výsledky náborové hry: **Payload CMS 3 + Next.js + Postgres (Neon)**.
Všechna data jsou fiktivní. Žádný žebříček jednotlivců.

| Kdo | Kde | Přístup | Vidí |
|---|---|---|---|
| Student | `/v/<token>` | osobní odkaz, bez hesla | svůj výsledek, vysvětlení kompetencí, srovnání s průměrem, další krok |
| Učitel | `/ucitel` | e-mail + heslo | souhrny svých tříd (od 5 hráčů), tipy k interpretaci |
| Tým IT NeŠkoly | `/tym`, `/admin`, `/knihovna` | e-mail + heslo, role `tym` | vše + hledání hráčů, export souhrnů do CSV, náhled „Zobrazit“ se štítkem SIMULACE a knihovna komponent (vzhled portálu) |

## Živá ukázka

**Odkaz:** [neskola-portal-v2.vercel.app](https://neskola-portal-v2.vercel.app) (běží s `DEMO_MODE=true`, všechna data jsou vymyšlená)

Přihlášení přes demo účty (viz [Demo účty](#demo-účty)), heslo předáme v odevzdání.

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
| `DEMO_MODE` | `true` = štítek SIMULACE, náhled „Zobrazit“ u hráče a demo účty na přihlášení; `false` = vypnuto |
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

Pohled studenta: přihlas se jako tým, na `/tym` najdi hráče (filtr „Najít hráče“) a klikni na **Zobrazit**. Pohled učitele je v části **Zobrazit jako učitel**.

## Příkazy

| Příkaz | Co dělá |
|---|---|
| `pnpm dev` | spustí aplikaci pro vývoj |
| `pnpm build` / `pnpm start` | produkční build a spuštění |
| `pnpm migrate` | použije migrace ze `src/migrations` na databázi |
| `pnpm seed` | fiktivní data (42 hráčů, 2 školy, 4 třídy, veřejnost), texty, pásma, demo účty; jde spustit opakovaně |
| `pnpm test` | testy oprávnění, tokenu, souhrnů a endpointu (Vitest, proti databázi) |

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
