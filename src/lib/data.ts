/* ============================================================
   src/lib/data.ts — JEDINÉ místo, kde se načítají data (v2).

   Nástupce data.js z v1. Rozdíl:
   - v1: prohlížeč stáhl celý data.json a „schovával“ ho → každý viděl vše.
   - v2: tyto funkce běží jen na SERVERU (stránky a endpointy Next.js).
     Do prohlížeče odejde jen výsledek funkce, nic víc.

   Pravidla:
   - Funkce pro učitele/tým dostávají `user` a volají Payload
     s overrideAccess: false → hlídá to src/access/.
   - Student nemá účet, pozná se jen tokenem. nactiHraceDleTokenu()
     proto vrací jen jeho vlastní výsledek a nic dalšího.
   - Souhrn třídy až od MIN_HRACU_SOUHRN hráčů, jinak „málo dat“.
   - Žádný žebříček: žádná funkce nevrací seznam výsledků jednotlivců.
   ============================================================ */
import type { Payload } from 'payload'
import { uciTridu, type Uzivatel } from '../access/role'
import { AKTY, KOMPETENCE_KLICE, MIN_HRACU_SOUHRN, type KompetenceKlic } from './hra'

/* ---------- Pásma (v1: pasmo, pasmoSkore, pasmoUkolu) ---------- */

export type Pasmo = { odSkore: number; nazev: string; barva: 'top' | 'ok' | 'mid' | 'dev' }

/** Barvy pásem pro stránky (v1: hodnota `b` v pasmoSkore). */
export const BARVY_PASEM: Record<Pasmo['barva'], string> = {
  top: '#2f5f17',
  ok: '#7ab648',
  mid: '#e0b43a',
  dev: '#e8854a',
}

/** Ze skóre určí pásmo podle sady z administrace (global dalsi-kroky). */
export function pasmoSkore(skore: number | null | undefined, pasma: Pasmo[]): Pasmo | null {
  if (skore === null || skore === undefined) return null
  const serazena = [...pasma].sort((a, b) => b.odSkore - a.odSkore)
  return serazena.find((p) => skore >= p.odSkore) ?? serazena[serazena.length - 1] ?? null
}

/** Štítek k jednomu úkolu hry (v1: pasmoUkolu). Úkoly mají vlastní, jemnější hranice. */
export function pasmoUkolu(skore: number | null | undefined) {
  if (skore === null || skore === undefined) return null
  if (skore >= 90) return { t: 'Výjimečné', c: 'top' as const }
  if (skore >= 60) return { t: 'Silné', c: 'ok' as const }
  if (skore >= 50) return { t: 'Dobré', c: 'mid' as const }
  return { t: 'K procvičení', c: 'dev' as const }
}

/* ---------- Texty (v1: KOMPETENCE, ZLEPSENI, OBORY) ---------- */

/** Texty ke kompetencím z administrace, jako mapa podle klíče. Bez osobních údajů. */
export async function nactiKompetence(payload: Payload) {
  const r = await payload.find({ collection: 'kompetence', limit: 20, depth: 0, overrideAccess: false })
  return Object.fromEntries(r.docs.map((k) => [k.klic, k])) as Record<KompetenceKlic, (typeof r.docs)[number]>
}

/** Další kroky a pásma z administrace. */
export async function nactiDalsiKroky(payload: Payload) {
  const g = await payload.findGlobal({ slug: 'dalsi-kroky', depth: 0, overrideAccess: false })
  return { ...g, pasma: (g.pasma ?? []) as Pasma }
}
type Pasma = Pasmo[]

/* ---------- Student (v1: nactiHrace1(id)) ---------- */

/** Token musí vypadat jako náš token, jinak se databáze vůbec neptáme. */
const TVAR_TOKENU = /^[A-Za-z0-9_-]{32}$/

/**
 * Výsledek studenta podle tokenu z odkazu /v/<token>.
 * Vrátí null, když token neplatí → stránka zavolá notFound() a ukáže 404.
 * Vrací jen to, co student smí vidět: svou přezdívku a svůj výsledek.
 * Žádné ID, žádný token, žádnou třídu, nic o ostatních.
 */
export async function nactiHraceDleTokenu(payload: Payload, token: string) {
  if (!TVAR_TOKENU.test(token)) return null

  // Student nemá účet, proto overrideAccess: true. Bezpečné jen díky tomu,
  // že hledáme přesně podle tajného tokenu a níže vybíráme jen povolená pole.
  const hraci = await payload.find({
    collection: 'hraci',
    where: { token: { equals: token } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const hrac = hraci.docs[0]
  if (!hrac) return null

  const vysledky = await payload.find({
    collection: 'vysledky',
    where: { hrac: { equals: hrac.id } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const v = vysledky.docs[0]
  if (!v) return null

  return {
    prezdivka: hrac.prezdivka,
    dokonceno: !!v.dokonceno,
    datumRegistrace: v.datumRegistrace,
    datumDohrani: v.datumDohrani ?? null,
    casHraniMin: v.casHraniMin ?? null,
    celkem: { skore: v.celkem?.skore ?? null, percentil: v.celkem?.percentil ?? null },
    kompetence: Object.fromEntries(
      KOMPETENCE_KLICE.map((k) => [k, { skore: v.kompetence?.[k]?.skore ?? null, percentil: v.kompetence?.[k]?.percentil ?? null }]),
    ) as Record<KompetenceKlic, { skore: number | null; percentil: number | null }>,
    ukoly: AKTY.map((akt) => ({
      nazev: akt.nazev,
      ukoly: akt.ukoly.map(([klic, nazev, kompetence]) => ({
        klic,
        nazev,
        kompetence,
        skore: (v.ukoly as Record<string, number | null | undefined> | undefined)?.[klic] ?? null,
      })),
    })),
  }
}

/**
 * Průměr všech hráčů, kteří hru dohráli (pro „srovnání s průměrem“).
 * Je to průměr přes všechny školy i veřejnost, takže z něj nejde nikoho poznat.
 */
export async function nactiPrumerVsech(payload: Payload) {
  const r = await payload.find({
    collection: 'vysledky',
    where: { dokonceno: { equals: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  return prumery(r.docs)
}

/* ---------- Učitel (v1: nactiSkoly, nactiTridy) ---------- */

/** Třídy, které přihlášený učitel učí (tým vidí všechny). */
export async function nactiTridy(payload: Payload, user: Uzivatel) {
  const r = await payload.find({ collection: 'tridy', depth: 1, limit: 100, sort: 'nazev', user, overrideAccess: false })
  return r.docs.map((t) => ({
    id: t.id,
    nazev: t.nazev,
    kod: t.kod,
    skola: typeof t.skola === 'object' && t.skola ? t.skola.nazev : null,
  }))
}

/** Školy, které přihlášený uživatel smí vidět. */
export async function nactiSkoly(payload: Payload, user: Uzivatel) {
  const r = await payload.find({ collection: 'skoly', depth: 0, limit: 100, user, overrideAccess: false })
  return r.docs.map((s) => ({ id: s.id, kod: s.kod, nazev: s.nazev, mesto: s.mesto ?? null }))
}

export type SouhrnTridy =
  | { stav: 'nepovoleno' }
  | { stav: 'malo-dat' }
  | {
      stav: 'ok'
      pocetHracu: number
      pocetDohralo: number
      celkem: number | null
      kompetence: Record<KompetenceKlic, number | null>
    }

/**
 * Souhrn jedné třídy pro učitele. Počítá se tady, na serveru.
 * - Cizí třída → { stav: 'nepovoleno' } (endpoint vrátí 403).
 * - Méně než MIN_HRACU_SOUHRN hráčů, kteří hru dohráli → { stav: 'malo-dat' }, ŽÁDNÁ čísla.
 * - Jinak průměry za třídu. Nikdy ne jednotlivé výsledky ani pořadí.
 *
 * Proti „odečtení“ jednotlivce: učitel dostává souhrny jen po třídách,
 * žádný souhrn za celou školu. Počty i průměry jsou za tutéž skupinu hráčů.
 */
export async function souhrnTridy(payload: Payload, user: Uzivatel, tridaId: number | string): Promise<SouhrnTridy> {
  const jeTym = user?.role === 'tym'
  if (!jeTym && !uciTridu(user, tridaId)) return { stav: 'nepovoleno' }

  // Výsledky jsou jen pro tým, proto je čte server sám (overrideAccess: true)
  // a učiteli pošle jen průměry. Oprávnění k třídě jsme ověřili o řádek výš.
  const hraci = await payload.find({
    collection: 'hraci',
    where: { trida: { equals: tridaId } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const ids = hraci.docs.map((h) => h.id)
  if (ids.length === 0) return { stav: 'malo-dat' }

  const vysledky = await payload.find({
    collection: 'vysledky',
    where: { hrac: { in: ids }, dokonceno: { equals: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  if (vysledky.docs.length < MIN_HRACU_SOUHRN) return { stav: 'malo-dat' }

  return { stav: 'ok', pocetHracu: ids.length, pocetDohralo: vysledky.docs.length, ...prumery(vysledky.docs) }
}

/* ---------- Pomocné ---------- */

type VysledekProPrumer = {
  celkem?: { skore?: number | null } | null
  kompetence?: Partial<Record<KompetenceKlic, { skore?: number | null } | null>> | null
}

const prumer = (cisla: Array<number | null | undefined>): number | null => {
  const platna = cisla.filter((x): x is number => typeof x === 'number')
  return platna.length ? Math.round(platna.reduce((a, b) => a + b, 0) / platna.length) : null
}

function prumery(docs: VysledekProPrumer[]) {
  return {
    celkem: prumer(docs.map((d) => d.celkem?.skore)),
    kompetence: Object.fromEntries(
      KOMPETENCE_KLICE.map((k) => [k, prumer(docs.map((d) => d.kompetence?.[k]?.skore))]),
    ) as Record<KompetenceKlic, number | null>,
  }
}
