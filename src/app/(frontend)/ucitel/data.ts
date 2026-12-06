/**
 * Data pro pohled učitele. Sdílí je stránka /ucitel i náhled týmu „Zobrazit jako učitel“.
 * Vše jde přes funkce z src/lib/data.ts s právy daného učitele.
 */
import type { Payload } from 'payload'
import type { Uzivatel } from '@/access/role'
import { nactiSkoly, nactiTridy, souhrnSkoly, souhrnTridy } from '@/lib/data'

export async function prehledUcitele(payload: Payload, user: Uzivatel) {
  const [tridy, skoly] = await Promise.all([nactiTridy(payload, user), nactiSkoly(payload, user)])
  const skola = skoly[0] ?? null
  return {
    tridy: await Promise.all(tridy.map(async (t) => ({ ...t, souhrn: await souhrnTridy(payload, user, t.id) }))),
    skola: skola ? { nazev: skola.nazev, souhrn: await souhrnSkoly(payload, user, skola.id) } : null,
  }
}

/** Adresa třídy pro učitele: /ucitel/<skola>/<trida>, např. /ucitel/javorova/3a. */
export const adresaTridy = (t: { kod: string; skolaKod: string | null }) =>
  t.skolaKod && t.kod.startsWith(`${t.skolaKod}-`) ? `/ucitel/${t.skolaKod}/${t.kod.slice(t.skolaKod.length + 1)}` : `/ucitel`

/** Najde třídu podle kódu, ale jen mezi třídami, které uživatel smí vidět. */
export async function tridaUcitele(payload: Payload, user: Uzivatel, kod: string) {
  const r = await payload.find({
    collection: 'tridy',
    where: { kod: { equals: kod } },
    depth: 1,
    limit: 1,
    user,
    overrideAccess: false,
  })
  const t = r.docs[0]
  if (!t) return null
  return { id: t.id, nazev: t.nazev, kod: t.kod, skola: typeof t.skola === 'object' && t.skola ? t.skola : null }
}
