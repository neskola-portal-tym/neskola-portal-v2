/**
 * /ucitel/<skola>/<trida> — souhrn jedné třídy, např. /ucitel/javorova/3a.
 * Cizí nebo neexistující třída vypadá stejně: 404.
 */
import { notFound, redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { kodTridy } from '@/import/mapovani'
import { nactiDalsiKroky, nactiKompetence, nactiPrumerVsech, souhrnTridy } from '@/lib/data'
import { rozlozeniTridy } from '@/lib/rozlozeni'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { DetailTridy } from '../../../components/Trida'
import { tridaUcitele } from '../../data'

export const dynamic = 'force-dynamic'

export default async function TridaPage({ params }: { params: Promise<{ skola: string; trida: string }> }) {
  const { skola, trida } = await params
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (!/^[a-z0-9-]{1,40}$/.test(skola) || !/^[a-z0-9]{1,20}$/.test(trida)) notFound()

  const payload = await ziskejPayload()
  const u = user as unknown as Uzivatel
  const t = await tridaUcitele(payload, u, kodTridy(skola, trida))
  if (!t || t.skola?.kod !== skola) notFound() // cizí třída vypadá stejně jako neexistující

  const [souhrn, prumer, K, kroky] = await Promise.all([
    souhrnTridy(payload, u, t.id),
    nactiPrumerVsech(payload),
    nactiKompetence(payload),
    nactiDalsiKroky(payload),
  ])
  if (souhrn.stav === 'nepovoleno') notFound()
  const rozlozeni = await rozlozeniTridy(payload, u, t.id, kroky.pasma)

  return <DetailTridy nazev={t.nazev} skola={t.skola?.nazev} souhrn={souhrn} prumer={prumer} K={K} pasma={kroky.pasma} rozlozeni={rozlozeni} bootcampOdkaz={kroky.bootcampOdkaz} demo={DEMO_MODE} />
}
