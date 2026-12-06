import type { CollectionConfig } from 'payload'
import { jenTym, kdokoli } from '../access/pravidla'
import { KOMPETENCE_KLICE, KOMPETENCE_NAZVY } from '../lib/hra'

/**
 * Texty ke kompetencím. Neobsahují osobní údaje, proto je smí číst kdokoli
 * (zobrazují se studentovi). Upravuje je tým v administraci, ne v kódu.
 */
export const Kompetence: CollectionConfig = {
  slug: 'kompetence',
  labels: { singular: 'Kompetence', plural: 'Kompetence' },
  admin: { useAsTitle: 'nazev', defaultColumns: ['nazev', 'klic', 'obor'] },
  access: { read: kdokoli, create: jenTym, update: jenTym, delete: jenTym },
  fields: [
    {
      name: 'klic',
      type: 'select',
      required: true,
      unique: true,
      options: KOMPETENCE_KLICE.map((k) => ({ label: KOMPETENCE_NAZVY[k], value: k })),
    },
    { name: 'nazev', type: 'text', required: true },
    { name: 'kratce', type: 'text', admin: { description: 'Krátký název do grafu, např. Logika' } },
    { name: 'coMeri', type: 'textarea', admin: { description: 'Jednou větou, co kompetence znamená.' } },
    { name: 'silnaStranka', type: 'textarea', admin: { description: 'Text, když je to silná stránka.' } },
    { name: 'tip', type: 'textarea', admin: { description: 'Tip k rozvoji, formulovaný povzbudivě.' } },
    { name: 'kroky', type: 'array', labels: { singular: 'Krok', plural: 'Kroky' }, fields: [{ name: 'text', type: 'text', required: true }] },
    {
      name: 'odkazy',
      type: 'array',
      labels: { singular: 'Odkaz', plural: 'Odkazy' },
      fields: [
        { name: 'nazev', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'obor', type: 'text', admin: { description: 'Kde se silná stránka uplatní, např. Data a analýza' } },
    { name: 'pozice', type: 'array', fields: [{ name: 'nazev', type: 'text', required: true }] },
  ],
}
