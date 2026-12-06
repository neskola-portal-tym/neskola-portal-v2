import type { GlobalConfig } from 'payload'

/**
 * Global „Další kroky“: jedno místo pro texty a nastavení, které platí pro všechny.
 * Hranice pásem jsou tady, aby existovala JEDNA sada a šla upravit v administraci.
 */
export const DalsiKroky: GlobalConfig = {
  slug: 'dalsi-kroky',
  label: 'Další kroky a pásma',
  access: {
    read: () => true, // jen obecné texty, žádné osobní údaje
    update: ({ req: { user } }) => (user as { role?: string } | null)?.role === 'tym',
  },
  fields: [
    { name: 'bootcampOdkaz', type: 'text', label: 'Odkaz na bootcamp' },
    { name: 'textDohrano', type: 'textarea', label: 'Další krok pro hráče, který hru dohrál' },
    { name: 'textNedohrano', type: 'textarea', label: 'Text pro hráče, který hru nedohrál' },
    {
      name: 'pasma',
      label: 'Pásma silných stránek (podle skóre v %)',
      type: 'array',
      admin: { description: 'Od nejvyššího. Hráč dostane první pásmo, jehož hranici dosáhne.' },
      fields: [
        { name: 'odSkore', type: 'number', required: true, min: 0, max: 100 },
        { name: 'nazev', type: 'text', required: true },
        {
          name: 'barva',
          type: 'select',
          required: true,
          options: [
            { label: 'Výjimečná', value: 'top' },
            { label: 'Silná', value: 'ok' },
            { label: 'Dobrý základ', value: 'mid' },
            { label: 'K rozvoji', value: 'dev' },
          ],
        },
      ],
    },
  ],
}
