import type { CollectionConfig, Field } from 'payload'
import { jenTym } from '../access/pravidla'
import { AKTY, KOMPETENCE_KLICE, KOMPETENCE_NAZVY } from '../lib/hra'

/** Skóre (0–100 %) a percentil (1–99) – stejný tvar pro každou kompetenci i celkový výsledek. */
const skoreAPercentil: Field[] = [
  { name: 'skore', type: 'number', min: 0, max: 100, admin: { description: 'Skóre v %' } },
  { name: 'percentil', type: 'number', min: 0, max: 100, admin: { description: 'Percentil 1–99' } },
]

/**
 * Výsledky hry. Jeden hráč = jeden výsledek.
 * Přes /api/vysledky je smí číst jen tým. Učitel dostane jen agregované souhrny
 * z vlastního endpointu (počítá je server), student jen svůj výsledek přes /v/<token>.
 */
export const Vysledky: CollectionConfig = {
  slug: 'vysledky',
  labels: { singular: 'Výsledek', plural: 'Výsledky' },
  admin: { useAsTitle: 'id', defaultColumns: ['hrac', 'dokonceno', 'datumRegistrace'] },
  access: { read: jenTym, create: jenTym, update: jenTym, delete: jenTym },
  fields: [
    { name: 'hrac', type: 'relationship', relationTo: 'hraci', required: true, unique: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'datumRegistrace', type: 'date', required: true },
        { name: 'datumDohrani', type: 'date', admin: { description: 'Prázdné = hru nedohrál(a).' } },
        { name: 'dokonceno', type: 'checkbox', defaultValue: false },
        { name: 'casHraniMin', type: 'number', min: 0, admin: { description: 'Čistý čas hraní v minutách' } },
      ],
    },
    { name: 'celkem', label: 'Celkový výsledek', type: 'group', fields: skoreAPercentil },
    {
      name: 'kompetence',
      type: 'group',
      fields: KOMPETENCE_KLICE.map((k) => ({
        name: k,
        label: KOMPETENCE_NAZVY[k],
        type: 'group' as const,
        fields: skoreAPercentil,
      })),
    },
    {
      name: 'ukoly',
      label: 'Úkoly (výsledek v %, prázdné = úkol nehrál)',
      type: 'group',
      fields: AKTY.flatMap((akt) =>
        akt.ukoly.map(([klic, nazev]) => ({
          name: klic,
          label: `${akt.nazev}: ${nazev}`,
          type: 'number' as const,
          min: 0,
          max: 100,
        })),
      ),
    },
  ],
}
