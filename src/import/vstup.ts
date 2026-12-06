/**
 * src/import/vstup.ts — tvar VSTUPNÍCH dat (jak vypadá data.json z v1).
 * Kdyby jednou přišla skutečná data odjinud (CSV, API), napíše se nový převodník
 * do tohoto tvaru a zbytek importéru zůstane beze změny.
 */
import type { KompetenceKlic } from '../lib/hra'

export type VstupSkoreAPercentil = { skore: number | null; percentil: number | null }

export type VstupSkola = { skolaId: string; nazev: string; mesto?: string | null }

export type VstupHrac = {
  hracId: string
  prezdivka: string
  datumRegistrace: string
  datumDohrani: string | null
  dokonceno: boolean
  casHraniMin: number | null
  kompetence: Record<KompetenceKlic, VstupSkoreAPercentil>
  celkem: VstupSkoreAPercentil
  ukoly: Record<string, number | null>
  skolaId: string | null
  trida: string | null
  verejnost: boolean
  sdilenoSUcitelem?: boolean
}

export type VstupData = { skoly: VstupSkola[]; hraci: VstupHrac[] }
