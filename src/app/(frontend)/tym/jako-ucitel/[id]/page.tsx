/**
 * /tym/jako-ucitel/<id> — tým vidí přehled tříd přesně s právy vybraného učitele.
 * Jen v demo režimu, se štítkem SIMULACE.
 */
import { notFound, redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { Simulace } from '../../../components/Simulace'
import { PrehledTrid } from '../../../components/Trida'
import { prehledUcitele } from '../../../ucitel/data'

export const dynamic = 'force-dynamic'

export default async function JakoUcitelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role !== 'tym' || !DEMO_MODE || !/^\d+$/.test(id)) notFound()

  const payload = await ziskejPayload()
  const ucitel = await payload.findByID({ collection: 'uzivatele', id, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!ucitel || ucitel.role !== 'ucitel') notFound()

  // Data načítáme s právy učitele, ne týmu → náhled ukáže přesně to, co uvidí on.
  const { tridy, skola } = await prehledUcitele(payload, ucitel as unknown as Uzivatel)

  return (
    <>
      <Simulace kdo={`učitel ${ucitel.email}`} />
      <PrehledTrid tridy={tridy} skola={skola} odkaz={(t) => `/tym/jako-ucitel/${id}/${t.kod}`} />
    </>
  )
}
