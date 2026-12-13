/**
 * Rozložení žáků třídy do pásem celkového skóre (pro graf u třídy).
 * Stejná ochrana jako souhrn třídy:
 * - cizí třída → null (učitel ji nedostane),
 * - méně než MIN_HRACU_SOUHRN hráčů, kteří hru dohráli → null, ŽÁDNÁ čísla,
 * - jinak jen počty žáků v pásmech. Nikdy jména, ID ani pořadí.
 */
import type { Payload } from 'payload'
import { uciTridu, type Uzivatel } from '../access/role'
import { pasmoSkore, type Pasmo } from './data'
import { MIN_HRACU_SOUHRN } from './hra'

export type RozlozeniPasma = Array<{ nazev: string; barva: Pasmo['barva']; pocet: number }>

export async function rozlozeniTridy(payload: Payload, user: Uzivatel, tridaId: number | string, pasma: Pasmo[]): Promise<RozlozeniPasma | null> {
  const tym = user?.role === 'tym'
  if (!tym && !uciTridu(user, tridaId)) return null

  // Výsledky smí číst jen tým, proto je čte server sám a učiteli pošle jen počty.
  const hraci = await payload.find({ collection: 'hraci', where: { trida: { equals: tridaId } }, pagination: false, depth: 0, overrideAccess: true })
  const ids = hraci.docs.map((h) => h.id)
  if (ids.length === 0) return null

  const vysledky = await payload.find({ collection: 'vysledky', where: { hrac: { in: ids } }, pagination: false, depth: 0, overrideAccess: true })
  const dohrane = vysledky.docs.filter((v) => v.dokonceno)
  if (dohrane.length < MIN_HRACU_SOUHRN) return null

  const serazena = [...pasma].sort((a, b) => b.odSkore - a.odSkore)
  const pocty = new Map<string, number>(serazena.map((p) => [p.nazev, 0]))
  for (const v of dohrane) {
    const p = pasmoSkore(v.celkem?.skore, pasma)
    if (p) pocty.set(p.nazev, (pocty.get(p.nazev) ?? 0) + 1)
  }
  return serazena.map((p) => ({ nazev: p.nazev, barva: p.barva, pocet: pocty.get(p.nazev) ?? 0 }))
}
