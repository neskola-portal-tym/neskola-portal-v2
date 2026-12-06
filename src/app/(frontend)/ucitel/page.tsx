import { redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { aktualniUzivatel, ziskejPayload } from '@/lib/server'
import { PrehledTrid } from '../components/Trida'
import { adresaTridy, prehledUcitele } from './data'

export const dynamic = 'force-dynamic'

export default async function UcitelPage() {
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role === 'tym') redirect('/tym')

  const payload = await ziskejPayload()
  const { tridy, skola } = await prehledUcitele(payload, user as unknown as Uzivatel)

  return <PrehledTrid tridy={tridy} skola={skola} odkaz={adresaTridy} />
}
