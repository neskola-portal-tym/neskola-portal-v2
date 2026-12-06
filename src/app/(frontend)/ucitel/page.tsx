import { redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { aktualniUzivatel, ziskejPayload } from '@/lib/server'
import { PrehledTrid } from '../components/Trida'
import { prehledUcitele } from './data'

export const dynamic = 'force-dynamic'

export default async function UcitelPage() {
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role === 'tym') redirect('/tym')

  const payload = await ziskejPayload()
  const tridy = await prehledUcitele(payload, user as unknown as Uzivatel)

  return <PrehledTrid tridy={tridy} odkaz={(t) => `/ucitel/${t.kod}`} />
}
