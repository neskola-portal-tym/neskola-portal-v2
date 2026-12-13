import { notFound, redirect } from 'next/navigation'
import type { Uzivatel } from '@/access/role'
import { nactiDalsiKroky, nactiKompetence, nactiPrumerVsech, souhrnTridy } from '@/lib/data'
import { rozlozeniTridy } from '@/lib/rozlozeni'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { Simulace } from '../../../../components/Simulace'
import { DetailTridy } from '../../../../components/Trida'
import { tridaUcitele } from '../../../../ucitel/data'

export const dynamic = 'force-dynamic'

export default async function JakoUcitelTridaPage({ params }: { params: Promise<{ id: string; trida: string }> }) {
  const { id, trida: kod } = await params
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role !== 'tym' || !DEMO_MODE || !/^\d+$/.test(id)) notFound()

  const payload = await ziskejPayload()
  const ucitel = await payload.findByID({ collection: 'uzivatele', id, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!ucitel || ucitel.role !== 'ucitel') notFound()
  const u = ucitel as unknown as Uzivatel

  const t = await tridaUcitele(payload, u, kod)
  if (!t) notFound()
  const [souhrn, prumer, K, kroky] = await Promise.all([
    souhrnTridy(payload, u, t.id),
    nactiPrumerVsech(payload),
    nactiKompetence(payload),
    nactiDalsiKroky(payload),
  ])
  if (souhrn.stav === 'nepovoleno') notFound()
  const rozlozeni = await rozlozeniTridy(payload, u, t.id, kroky.pasma)

  return (
    <>
      <Simulace kdo={`učitel ${ucitel.email}`} zpet={`/tym/jako-ucitel/${id}`} />
      <DetailTridy nazev={t.nazev} skola={t.skola?.nazev} souhrn={souhrn} prumer={prumer} K={K} pasma={kroky.pasma} rozlozeni={rozlozeni} bootcampOdkaz={kroky.bootcampOdkaz} demo={DEMO_MODE} />
    </>
  )
}
