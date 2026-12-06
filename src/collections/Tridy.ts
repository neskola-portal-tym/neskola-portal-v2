import type { CollectionConfig } from 'payload'
import { ctiTridy, jenTym } from '../access/pravidla'

/** Třídy. Učitel vidí jen své třídy. Počty hráčů se nikde neukládají, počítají se na serveru. */
export const Tridy: CollectionConfig = {
  slug: 'tridy',
  labels: { singular: 'Třída', plural: 'Třídy' },
  admin: { useAsTitle: 'nazev', defaultColumns: ['nazev', 'skola', 'kod'] },
  access: { read: ctiTridy, create: jenTym, update: jenTym, delete: jenTym },
  fields: [
    { name: 'nazev', type: 'text', required: true, admin: { description: 'Např. 3.A' } },
    { name: 'skola', type: 'relationship', relationTo: 'skoly', required: true },
    {
      name: 'kod',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Do adresy /ucitel/<skola>/<trida>, např. javorova-3a' },
    },
  ],
}
