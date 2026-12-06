/**
 * src/import/importuj.ts — zapíše vstupní data do Payloadu.
 *
 * Jde spustit opakovaně: každý záznam se hledá podle kódu (škola, třída, hráč)
 * a buď se vytvoří, nebo aktualizuje. Token hráče se při aktualizaci nemění,
 * takže odkazy /v/<token> zůstanou platné.
 *
 * Běží jako systémový skript (seed), proto používá overrideAccess: true.
 * NIKDY tuto funkci nevolej z endpointu pro přihlášeného uživatele.
 */
import type { Payload } from 'payload'
import { hracDoc, kodTridy, tridyZeVstupu, vysledekDoc, zkontrolujVstup } from './mapovani'
import type { VstupData } from './vstup'

type Kolekce = 'skoly' | 'tridy' | 'hraci' | 'vysledky'

/** Najde dokument podle pole, nebo ho vytvoří; existující aktualizuje. Vrací ID. */
async function upsert(payload: Payload, collection: Kolekce, pole: string, hodnota: unknown, data: Record<string, unknown>) {
  const nalez = await payload.find({
    collection,
    where: { [pole]: { equals: hodnota } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existujici = nalez.docs[0]
  if (existujici) {
    await payload.update({ collection, id: existujici.id, data, overrideAccess: true } as never)
    return existujici.id
  }
  const novy = await payload.create({ collection, data, overrideAccess: true } as never)
  return (novy as { id: number | string }).id
}

export async function importuj(payload: Payload, data: VstupData) {
  const chyby = zkontrolujVstup(data)
  if (chyby.length) throw new Error('Vstupní data nejsou v pořádku:\n' + chyby.join('\n'))

  const skolaId = new Map<string, number | string>()
  for (const s of data.skoly) {
    skolaId.set(s.skolaId, await upsert(payload, 'skoly', 'kod', s.skolaId, { kod: s.skolaId, nazev: s.nazev, mesto: s.mesto ?? '' }))
  }

  const tridaId = new Map<string, number | string>()
  for (const t of tridyZeVstupu(data)) {
    tridaId.set(t.kod, await upsert(payload, 'tridy', 'kod', t.kod, { kod: t.kod, nazev: t.nazev, skola: skolaId.get(t.skolaKod) }))
  }

  for (const h of data.hraci) {
    const hracId = await upsert(payload, 'hraci', 'importKod', h.hracId, {
      ...hracDoc(h),
      skola: h.verejnost || !h.skolaId ? null : skolaId.get(h.skolaId),
      trida: h.verejnost || !h.skolaId || !h.trida ? null : tridaId.get(kodTridy(h.skolaId, h.trida)),
    })
    await upsert(payload, 'vysledky', 'hrac', hracId, { ...vysledekDoc(h), hrac: hracId })
  }

  return { skoly: skolaId.size, tridy: tridaId.size, hraci: data.hraci.length }
}
