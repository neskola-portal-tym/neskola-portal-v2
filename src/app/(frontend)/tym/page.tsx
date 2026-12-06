/**
 * /tym — přehled náboru pro tým IT NeŠkoly. Jen souhrnná čísla, žádný žebříček.
 * V demo režimu navíc náhled „Zobrazit jako student / učitel“ se štítkem SIMULACE.
 */
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { nactiDalsiKroky, nactiKompetence, type Pasmo } from '@/lib/data'
import { KOMPETENCE_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import type { Hraci, Vysledky } from '@/payload-types'
import { Pruhy } from '../components/Pruhy'

export const dynamic = 'force-dynamic'

const prumer = (xs: Array<number | null | undefined>) => {
  const p = xs.filter((x): x is number => typeof x === 'number')
  return p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null
}

export default async function TymPage() {
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role !== 'tym') redirect('/ucitel')

  const payload = await ziskejPayload()
  // Tým smí číst vše; i tak jdeme přes jeho oprávnění (overrideAccess: false).
  const [hraciR, vysledkyR, ucitelR, K, kroky] = await Promise.all([
    payload.find({ collection: 'hraci', depth: 1, pagination: false, user, overrideAccess: false, sort: 'prezdivka' }),
    payload.find({ collection: 'vysledky', depth: 0, pagination: false, user, overrideAccess: false }),
    payload.find({ collection: 'uzivatele', where: { role: { equals: 'ucitel' } }, depth: 1, pagination: false, user, overrideAccess: false }),
    nactiKompetence(payload),
    nactiDalsiKroky(payload),
  ])
  const hraci = hraciR.docs as Hraci[]
  const vysledekHrace = new Map((vysledkyR.docs as Vysledky[]).map((v) => [typeof v.hrac === 'object' ? v.hrac.id : v.hrac, v]))

  const dohrane = hraci.filter((h) => vysledekHrace.get(h.id)?.dokonceno)
  const skupiny = new Map<string, Hraci[]>()
  for (const h of hraci) {
    const nazev = h.verejnost
      ? 'Veřejnost'
      : `${typeof h.skola === 'object' && h.skola ? h.skola.nazev : '?'} · ${typeof h.trida === 'object' && h.trida ? h.trida.nazev : '?'}`
    skupiny.set(nazev, [...(skupiny.get(nazev) ?? []), h])
  }
  const kompetenceVsech = Object.fromEntries(
    KOMPETENCE_KLICE.map((k) => [k, prumer(dohrane.map((h) => vysledekHrace.get(h.id)?.kompetence?.[k]?.skore))]),
  ) as Record<KompetenceKlic, number | null>

  return (
    <div className="stack">
      <div>
        <div className="bar" />
        <h1>Jak si vede nábor</h1>
        <p className="lead">Souhrn všech hráčů. Jen součty a průměry, žádné pořadí jednotlivců.</p>
      </div>

      <div className="grid g4">
        <Kpi n={hraci.length} l="hráčů celkem" />
        <Kpi n={dohrane.length} l="hru dohrálo" />
        <Kpi n={hraci.length - dohrane.length} l="ještě nedohrálo" />
        <Kpi n={hraci.filter((h) => h.verejnost).length} l="z veřejnosti" />
      </div>

      <section className="grid g2">
        <div className="card">
          <h2>Podle škol a tříd</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Skupina</th>
                  <th className="r">Hrálo</th>
                  <th className="r">Dohrálo</th>
                  <th className="r">Průměr</th>
                </tr>
              </thead>
              <tbody>
                {[...skupiny.entries()].sort(([a], [b]) => (a === 'Veřejnost' ? 1 : b === 'Veřejnost' ? -1 : a.localeCompare(b, 'cs'))).map(([nazev, hs]) => {
                  const d = hs.filter((h) => vysledekHrace.get(h.id)?.dokonceno)
                  return (
                    <tr key={nazev}>
                      <td>{nazev}</td>
                      <td className="r">{hs.length}</td>
                      <td className="r">{d.length}</td>
                      <td className="r">{prumer(d.map((h) => vysledekHrace.get(h.id)?.celkem?.skore)) ?? '–'} %</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h2>Kompetence všech hráčů</h2>
          <Pruhy
            pasma={kroky.pasma as Pasmo[]}
            legendaJa="Průměr hráčů, kteří hru dohráli"
            radky={KOMPETENCE_KLICE.map((k) => ({ label: K[k]?.nazev ?? k, v: kompetenceVsech[k] }))}
          />
        </div>
      </section>

      <section className="card">
        <h2>Zobrazit jako</h2>
        {DEMO_MODE ? (
          <div className="grid g2">
            <form action="/tym/jako-student" method="get">
              <label htmlFor="hrac">Student</label>
              <select id="hrac" name="hrac" required defaultValue="">
                <option value="" disabled>
                  Vyber hráče
                </option>
                {hraci.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.prezdivka} · {h.verejnost ? 'veřejnost' : typeof h.trida === 'object' && h.trida ? h.trida.nazev : ''}
                    {vysledekHrace.get(h.id)?.dokonceno ? '' : ' (nedohráno)'}
                  </option>
                ))}
              </select>
              <button className="btn" type="submit">
                Zobrazit jako student
              </button>
            </form>
            <div>
              <label>Učitel</label>
              <div className="demo">
                {ucitelR.docs.map((u) => (
                  <Link key={u.id} className="lnk" href={`/tym/jako-ucitel/${u.id}`}>
                    {u.email}
                    {typeof u.skola === 'object' && u.skola ? ` · ${u.skola.nazev}` : ''}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Náhled je vypnutý, protože aplikace neběží v demo režimu (DEMO_MODE=false).
          </p>
        )}
      </section>
    </div>
  )
}

function Kpi({ n, l }: { n: number; l: string }) {
  return (
    <div className="card kpi">
      <div className="n">{n}</div>
      <div className="l">{l}</div>
    </div>
  )
}
