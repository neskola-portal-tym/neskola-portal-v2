/**
 * Data pro pohled učitele. Sdílí je stránka /ucitel i náhled týmu „Zobrazit jako učitel“.
 * Vše jde přes funkce z src/lib/data.ts s právy daného učitele.
 */
import type { Payload } from 'payload'
import type { Uzivatel } from '@/access/role'
import { nactiTridy, souhrnTridy } from '@/lib/data'

export async function prehledUcitele(payload: Payload, user: Uzivatel) {
  const tridy = await nactiTridy(payload, user)
  return Promise.all(tridy.map(async (t) => ({ ...t, souhrn: await souhrnTridy(payload, user, t.id) })))
}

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
