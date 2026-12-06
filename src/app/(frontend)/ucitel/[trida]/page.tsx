import { notFound, redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { nactiDalsiKroky, nactiKompetence, nactiPrumerVsech, souhrnTridy } from '@/lib/data'
import { aktualniUzivatel, ziskejPayload } from '@/lib/server'
import { DetailTridy } from '../../components/Trida'
import { tridaUcitele } from '../data'

export const dynamic = 'force-dynamic'

export default async function TridaPage({ params }: { params: Promise<{ trida: string }> }) {
  const { trida: kod } = await params
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')

  const payload = await ziskejPayload()
  const u = user as unknown as Uzivatel
  const t = await tridaUcitele(payload, u, kod)
  if (!t) notFound() // cizí třída vypadá stejně jako neexistující

  const [souhrn, prumer, K, kroky] = await Promise.all([
    souhrnTridy(payload, u, t.id),
    nactiPrumerVsech(payload),
    nactiKompetence(payload),
    nactiDalsiKroky(payload),
  ])
  if (souhrn.stav === 'nepovoleno') notFound()

  return <DetailTridy nazev={t.nazev} skola={t.skola?.nazev} souhrn={souhrn} prumer={prumer} K={K} pasma={kroky.pasma} />
}
