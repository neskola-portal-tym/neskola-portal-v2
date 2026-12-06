import type { CollectionConfig } from 'payload'
import { adminJenTym, jenTym, tymNeboSam } from '../access/pravidla'

/**
 * Účty učitelů a týmu (e-mail + heslo). Studenti účet nemají.
 * Učitel má vyplněnou školu a třídy, které učí: podle nich server filtruje data.
 */
export const Uzivatele: CollectionConfig = {
  slug: 'uzivatele',
  labels: { singular: 'Uživatel', plural: 'Uživatelé' },
  auth: true,
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'role', 'skola'] },
  access: {
    admin: adminJenTym, // do /admin smí jen tým
    read: tymNeboSam,
    create: jenTym,
    update: jenTym,
    delete: jenTym,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'ucitel',
      options: [
        { label: 'Tým IT NeŠkoly', value: 'tym' },
        { label: 'Učitel', value: 'ucitel' },
      ],
      saveToJWT: true,
      access: { update: ({ req: { user } }) => (user as { role?: string } | null)?.role === 'tym' },
    },
    {
      name: 'skola',
      type: 'relationship',
      relationTo: 'skoly',
      admin: { condition: (data) => data?.role === 'ucitel' },
    },
    {
      name: 'tridy',
      type: 'relationship',
      relationTo: 'tridy',
      hasMany: true,
      admin: { condition: (data) => data?.role === 'ucitel', description: 'Třídy, za které učitel vidí souhrny.' },
    },
  ],
}
