import type { CollectionConfig } from 'payload'
import { ctiSkoly, jenTym } from '../access/pravidla'

/** Školy. Učitel vidí jen tu svou. */
export const Skoly: CollectionConfig = {
  slug: 'skoly',
  labels: { singular: 'Škola', plural: 'Školy' },
  admin: { useAsTitle: 'nazev', defaultColumns: ['nazev', 'mesto', 'kod'] },
  access: { read: ctiSkoly, create: jenTym, update: jenTym, delete: jenTym },
  fields: [
    { name: 'kod', type: 'text', required: true, unique: true, index: true, admin: { description: 'Krátký kód do adresy, např. javorova' } },
    { name: 'nazev', type: 'text', required: true },
    { name: 'mesto', type: 'text' },
  ],
}
