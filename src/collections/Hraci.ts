import { randomBytes } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { jenTym, jenTymPole } from '../access/pravidla'

/** Náhodný token do odkazu /v/<token>: 24 bajtů = 192 bitů (zadání chce aspoň 128). */
export const novyToken = (): string => randomBytes(24).toString('base64url')

/**
 * Hráči. Přes /api/hraci je smí číst jen tým.
 * Student se ke svému záznamu dostane jen stránkou /v/<token>, která na serveru
 * najde hráče podle tokenu a pošle do prohlížeče jen jeho vlastní výsledek.
 */
export const Hraci: CollectionConfig = {
  slug: 'hraci',
  labels: { singular: 'Hráč', plural: 'Hráči' },
  admin: { useAsTitle: 'prezdivka', defaultColumns: ['prezdivka', 'skola', 'trida', 'verejnost'] },
  access: { read: jenTym, create: jenTym, update: jenTym, delete: jenTym },
  hooks: {
    beforeValidate: [
      ({ data, operation }) => {
        if (operation === 'create' && data && !data.token) data.token = novyToken()
        return data
      },
    ],
  },
  fields: [
    {
      name: 'token',
      type: 'text',
      unique: true,
      index: true,
      access: { read: jenTymPole, update: jenTymPole },
      admin: { readOnly: true, description: 'Vzniká automaticky. Tvoří odkaz /v/<token>. Nikdy to není ID hráče. Nový odkaz vydáš na stránce /tym.' },
    },
    {
      name: 'importKod',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, description: 'Fiktivní kód ze vstupních dat. Slouží jen importéru, aby seed šel spustit opakovaně.' },
    },
    { name: 'prezdivka', type: 'text', required: true, admin: { description: 'Jen fiktivní oslovení, žádné skutečné jméno.' } },
    { name: 'verejnost', type: 'checkbox', defaultValue: false, admin: { description: 'Hráč mimo školu (bez školy a třídy).' } },
    { name: 'skola', type: 'relationship', relationTo: 'skoly', admin: { condition: (d) => !d?.verejnost } },
    { name: 'trida', type: 'relationship', relationTo: 'tridy', admin: { condition: (d) => !d?.verejnost } },
    {
      name: 'sdilenoSUcitelem',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Bonus: student sám sdílel svou kartu. V základní verzi se nepoužívá.' },
    },
  ],
}
