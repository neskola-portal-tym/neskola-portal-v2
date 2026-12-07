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
import { idZRelace, jeTym, skolaUcitele, uciTridu, type Uzivatel } from '../access/role'
import { novyToken } from '../collections/Hraci'
import { AKTY, KOMPETENCE_KLICE, MIN_HRACU_SOUHRN, type KompetenceKlic } from './hra'

/* ---------- Pásma (v1: pasmo, pasmoSkore, pasmoUkolu) ---------- */

export type Pasmo = { odSkore: number; nazev: string; barva: 'top' | 'ok' | 'mid' | 'dev' }

/** Barvy pásem pro stránky (v1: hodnota `b` v pasmoSkore). */
export const BARVY_PASEM: Record<Pasmo['barva'], string> = {
  top: '#2f5f17',
  ok: '#70B746',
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
    skolaKod: typeof t.skola === 'object' && t.skola ? t.skola.kod : null,
  }))
}

/** Školy, které přihlášený uživatel smí vidět. */
export async function nactiSkoly(payload: Payload, user: Uzivatel) {
  const r = await payload.find({ collection: 'skoly', depth: 0, limit: 100, user, overrideAccess: false })
  return r.docs.map((s) => ({ id: s.id, kod: s.kod, nazev: s.nazev, mesto: s.mesto ?? null }))
}

/** Kolik hráčů skupiny dokončilo který akt hry (odpověď na „kde žáci odpadají“). */
export type Odpadani = Array<{ akt: string; dokoncilo: number }>

export type SouhrnTridy =
  | { stav: 'nepovoleno' }
  | { stav: 'malo-dat' }
  | {
      stav: 'ok'
      pocetHracu: number
      pocetDohralo: number
      celkem: number | null
      kompetence: Record<KompetenceKlic, number | null>
      odpadani: Odpadani
    }

/**
 * Souhrn jedné třídy pro učitele. Počítá se tady, na serveru.
 * - Cizí třída → { stav: 'nepovoleno' } (endpoint vrátí 403).
 * - Méně než MIN_HRACU_SOUHRN hráčů, kteří hru dohráli → { stav: 'malo-dat' }, ŽÁDNÁ čísla.
 * - Jinak průměry za třídu. Nikdy ne jednotlivé výsledky ani pořadí.
 *
 * „Kde žáci odpadají“: počet hráčů, kteří dokončili jednotlivé akty, jen nad prahem.
 * Souhrn celé školy počítá souhrnSkoly() s ochranou proti dopočítání.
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
    where: { hrac: { in: ids } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const dohrane = vysledky.docs.filter((v) => v.dokonceno)
  if (dohrane.length < MIN_HRACU_SOUHRN) return { stav: 'malo-dat' }

  return {
    stav: 'ok',
    pocetHracu: ids.length,
    pocetDohralo: dohrane.length,
    ...prumery(dohrane),
    odpadani: odpadani(vysledky.docs),
  }
}

/* ---------- Škola (souhrn za celou školu) ---------- */

export type SouhrnSkoly =
  | { stav: 'nepovoleno' }
  | { stav: 'malo-dat'; duvod: 'malo-hracu' | 'dopocitani' }
  | {
      stav: 'ok'
      pocetHracu: number
      pocetDohralo: number
      celkem: number | null
      kompetence: Record<KompetenceKlic, number | null>
      /** Průměr hráčů ze všech škol; null, když by z něj šlo dopočítat malou skupinu. */
      prumerSkol: { celkem: number | null; kompetence: Record<KompetenceKlic, number | null> } | null
    }

/**
 * Souhrn celé školy pro jejího učitele (nebo tým).
 * - Cizí škola → { stav: 'nepovoleno' }.
 * - Méně než MIN_HRACU_SOUHRN dohraných → „málo dat“.
 * - OCHRANA PROTI DOPOČÍTÁNÍ: souhrny tříd nad prahem jsou vidět. Kdyby hráčů školy
 *   mimo tyto třídy bylo 1 až MIN_HRACU_SOUHRN − 1, šlo by jejich výsledek spočítat
 *   jako „škola minus třídy“. V tom případě souhrn školy neukážeme vůbec.
 */
export async function souhrnSkoly(payload: Payload, user: Uzivatel, skolaId: number | string): Promise<SouhrnSkoly> {
  if (!jeTym(user) && skolaUcitele(user) !== String(skolaId)) return { stav: 'nepovoleno' }

  // Hráči všech škol (bez veřejnosti). Čte server, učitel dostane jen průměry.
  const hraci = await payload.find({
    collection: 'hraci',
    where: { skola: { exists: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const hracPodleId = new Map(hraci.docs.map((h) => [String(h.id), h]))
  const zeSkoly = hraci.docs.filter((h) => idZRelace(h.skola) === String(skolaId))
  if (zeSkoly.length === 0) return { stav: 'malo-dat', duvod: 'malo-hracu' }

  const vysledky = await payload.find({
    collection: 'vysledky',
    where: { hrac: { in: hraci.docs.map((h) => h.id) }, dokonceno: { equals: true } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const dohrane = vysledky.docs
    .map((v) => ({ v, h: hracPodleId.get(idZRelace(v.hrac) ?? '') }))
    .filter((x): x is { v: (typeof vysledky.docs)[number]; h: (typeof hraci.docs)[number] } => !!x.h)
  const nasi = dohrane.filter((x) => idZRelace(x.h.skola) === String(skolaId))
  if (nasi.length < MIN_HRACU_SOUHRN) return { stav: 'malo-dat', duvod: 'malo-hracu' }

  const poTridach = new Map<string, number>()
  for (const x of nasi) {
    const t = idZRelace(x.h.trida) ?? 'bez-tridy'
    poTridach.set(t, (poTridach.get(t) ?? 0) + 1)
  }
  const veViditelnychTridach = [...poTridach.entries()]
    .filter(([t, n]) => t !== 'bez-tridy' && n >= MIN_HRACU_SOUHRN)
    .reduce((a, [, n]) => a + n, 0)
  const zbytek = nasi.length - veViditelnychTridach
  if (zbytek > 0 && zbytek < MIN_HRACU_SOUHRN) return { stav: 'malo-dat', duvod: 'dopocitani' }

  // Stejné pravidlo pro průměr škol: „všechny školy minus naše“ nesmí být malá skupina.
  const ostatni = dohrane.length - nasi.length
  const prumerSkol = ostatni === 0 || ostatni >= MIN_HRACU_SOUHRN ? prumery(dohrane.map((x) => x.v)) : null

  return { stav: 'ok', pocetHracu: zeSkoly.length, pocetDohralo: nasi.length, ...prumery(nasi.map((x) => x.v)), prumerSkol }
}

/* ---------- Tým: nový odkaz pro studenta ---------- */

/**
 * Vydá hráči nový token. Starý odkaz /v/<token> tím přestane platit.
 * Smí jen tým (kontroluje to i Payload přes overrideAccess: false).
 * Vrátí nový token, nebo null, když to uživatel nesmí nebo hráč neexistuje.
 */
export async function vydejNovyOdkaz(payload: Payload, user: Uzivatel, hracId: number | string): Promise<string | null> {
  if (!jeTym(user) || !/^\d+$/.test(String(hracId))) return null
  try {
    const h = await payload.update({
      collection: 'hraci',
      id: hracId,
      data: { token: novyToken() },
      depth: 0,
      user,
      overrideAccess: false,
    })
    return h.token ?? null
  } catch {
    return null
  }
}

/* ---------- Pomocné ---------- */

/** Akt je dokončený, když mají výsledek všechny jeho úkoly. */
function odpadani(docs: Array<{ ukoly?: unknown }>): Odpadani {
  return AKTY.map((akt) => ({
    akt: akt.nazev,
    dokoncilo: docs.filter((d) => {
      const u = (d.ukoly ?? {}) as Record<string, number | null | undefined>
      return akt.ukoly.every(([k]) => typeof u[k] === 'number')
    }).length,
  }))
}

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
