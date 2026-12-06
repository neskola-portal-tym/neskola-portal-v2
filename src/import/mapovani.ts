/**
 * src/import/mapovani.ts — čisté funkce, které převádějí vstupní data na dokumenty kolekcí.
 * Nesahají do databáze, takže se dají snadno otestovat.
 */
import { KOMPETENCE_KLICE, UKOLY_KLICE } from '../lib/hra'
import type { VstupData, VstupHrac } from './vstup'

/** Kód třídy do adresy: javorova + 3.A → javorova-3a */
export const kodTridy = (skolaKod: string, trida: string): string =>
  `${skolaKod}-${trida.replace(/[^0-9a-zA-Z]/g, '').toLowerCase()}`

/** Unikátní třídy ze vstupu (veřejnost nemá třídu). */
export const tridyZeVstupu = (data: VstupData) => {
  const mapa = new Map<string, { nazev: string; skolaKod: string; kod: string }>()
  for (const h of data.hraci) {
    if (h.verejnost || !h.skolaId || !h.trida) continue
    const kod = kodTridy(h.skolaId, h.trida)
    if (!mapa.has(kod)) mapa.set(kod, { nazev: h.trida, skolaKod: h.skolaId, kod })
  }
  return [...mapa.values()].sort((a, b) => a.kod.localeCompare(b.kod))
}

/** Hráč → data pro kolekci `hraci` (bez relací; ty doplní importér podle ID v databázi). */
export const hracDoc = (h: VstupHrac) => ({
  importKod: h.hracId,
  prezdivka: h.prezdivka,
  verejnost: !!h.verejnost,
  sdilenoSUcitelem: !!h.sdilenoSUcitelem,
})

/** Hráč → data pro kolekci `vysledky` (bez relace na hráče). */
export const vysledekDoc = (h: VstupHrac) => ({
  datumRegistrace: h.datumRegistrace,
  datumDohrani: h.datumDohrani ?? null,
  dokonceno: !!h.dokonceno && !!h.datumDohrani,
  casHraniMin: h.casHraniMin ?? null,
  celkem: { skore: h.celkem?.skore ?? null, percentil: h.celkem?.percentil ?? null },
  kompetence: Object.fromEntries(
    KOMPETENCE_KLICE.map((k) => [
      k,
      { skore: h.kompetence?.[k]?.skore ?? null, percentil: h.kompetence?.[k]?.percentil ?? null },
    ]),
  ),
  ukoly: Object.fromEntries(UKOLY_KLICE.map((k) => [k, h.ukoly?.[k] ?? null])),
})

/** Rychlá kontrola vstupu: vrátí seznam problémů (prázdný = v pořádku). */
export const zkontrolujVstup = (data: VstupData): string[] => {
  const chyby: string[] = []
  const skoly = new Set(data.skoly.map((s) => s.skolaId))
  const videno = new Set<string>()
  for (const h of data.hraci) {
    if (videno.has(h.hracId)) chyby.push(`Duplicitní kód hráče ${h.hracId}`)
    videno.add(h.hracId)
    if (!h.verejnost && (!h.skolaId || !h.trida)) chyby.push(`Hráč ${h.hracId}: chybí škola nebo třída`)
    if (h.skolaId && !skoly.has(h.skolaId)) chyby.push(`Hráč ${h.hracId}: neznámá škola ${h.skolaId}`)
  }
  return chyby
}
