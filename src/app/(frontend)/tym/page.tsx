/**
 * /tym — přehled náboru pro tým IT NeŠkoly. Jen souhrnná čísla, žádný žebříček.
 * V demo režimu navíc náhled „Zobrazit jako student / učitel“ se štítkem SIMULACE.
 */
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { nactiDalsiKroky, nactiKompetence, pasmoSkore, type Pasmo } from '@/lib/data'
import { KOMPETENCE_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import type { Hraci, Vysledky } from '@/payload-types'
import { Kruh } from '../components/Kruh'

export const dynamic = 'force-dynamic'

const prumer = (xs: Array<number | null | undefined>) => {
  const p = xs.filter((x): x is number => typeof x === 'number')
  return p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null
}

export default async function TymPage({ searchParams }: { searchParams: Promise<{ novy?: string; chyba?: string; hledat?: string }> }) {
  const { novy, chyba, hledat } = await searchParams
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
  const novyHrac = novy ? hraci.find((h) => String(h.id) === novy) : undefined
  // Hledání hráče podle přezdívky, školy nebo třídy (jen přezdívky, žádná jména)
  const dotaz = (hledat ?? '').trim().toLowerCase()
  const nalezeni = dotaz
    ? hraci
        .filter((h) => [h.prezdivka, h.verejnost ? 'veřejnost' : '', nazevSkoly(h), nazevTridy(h)].join(' ').toLowerCase().includes(dotaz))
        .slice(0, 30)
    : []
  const verejnaAdresa = process.env.PUBLIC_URL ?? ''
  const kompetenceVsech = Object.fromEntries(
    KOMPETENCE_KLICE.map((k) => [k, prumer(dohrane.map((h) => vysledekHrace.get(h.id)?.kompetence?.[k]?.skore))]),
  ) as Record<KompetenceKlic, number | null>

  return (
    <div className="stack">
      <div>
        <div className="bar" />
        <h1>Jak si vede nábor</h1>
        <p className="lead">Souhrn všech hráčů. Jen součty a průměry, žádné pořadí jednotlivců.</p>
        <p style={{ margin: '12px 0 0' }}>
          <a className="btn ghost" href="/tym/export">
            Stáhnout tabulku (CSV)
          </a>
        </p>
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
          <p className="small muted">Pruh = kolik hráčů hru dohrálo. Kruh = jejich průměrné skóre.</p>
          <ul className="skupiny">
            {[...skupiny.entries()]
              .sort(([a], [b]) => (a === 'Veřejnost' ? 1 : b === 'Veřejnost' ? -1 : a.localeCompare(b, 'cs')))
              .map(([nazev, hs], i) => {
                const d = hs.filter((h) => vysledekHrace.get(h.id)?.dokonceno)
                const [skola, trida] = nazev.includes(' · ') ? nazev.split(' · ') : ['', nazev]
                const podil = hs.length ? Math.round((d.length / hs.length) * 100) : 0
                return (
                  <li key={nazev} className="skupina">
                    <div>
                      {skola && <div className="small muted">{skola}</div>}
                      <strong className="sk-nazev">{trida}</strong>
                      <div className="track sk-track" role="img" aria-label={`Dohrálo ${d.length} z ${hs.length}`}>
                        <div className="fill" style={{ width: `${podil}%`, background: 'var(--brand)', animationDelay: `${i * 0.07}s` }} />
                      </div>
                      <div className="small muted">
                        dohrálo <strong>{d.length}</strong> z {hs.length}
                      </div>
                    </div>
                    <Kruh hodnota={prumer(d.map((h) => vysledekHrace.get(h.id)?.celkem?.skore))} velikost="s" />
                  </li>
                )
              })}
          </ul>
        </div>
        <div className="card">
          <h2>Kompetence všech hráčů</h2>
          <p className="small muted">Průměr hráčů, kteří hru dohráli. Barva podle pásma.</p>
          <div className="kruhy">
            {KOMPETENCE_KLICE.map((k) => {
              const p = pasmoSkore(kompetenceVsech[k], kroky.pasma as Pasmo[])
              return (
                <div key={k} className="kruh-polozka">
                  <Kruh hodnota={kompetenceVsech[k]} velikost="m" />
                  <strong>{K[k]?.nazev ?? k}</strong>
                  {p && <span className={`pill ${p.barva}`}>{p.nazev}</span>}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="card" id="hledani">
        <h2>Najít hráče</h2>
        <p className="muted small">Hledej podle přezdívky, školy nebo třídy.</p>
        <form action="/tym#hledani" method="get">
          <label htmlFor="hledat">Hledat</label>
          <input id="hledat" name="hledat" type="search" defaultValue={hledat ?? ''} placeholder="např. 3.A nebo přezdívka" />
          <button className="btn" type="submit">
            Hledat
          </button>
        </form>
        {dotaz && nalezeni.length === 0 && <p className="note">Nikdo takový se nenašel.</p>}
        {nalezeni.length > 0 && (
          <ul className="skupiny" style={{ marginTop: 12 }}>
            {nalezeni.map((h) => (
              <li key={h.id} className="skupina">
                <div>
                  <strong>{h.prezdivka}</strong>
                  <div className="small muted">
                    {h.verejnost ? 'veřejnost' : `${nazevSkoly(h)} · ${nazevTridy(h)}`}
                    {vysledekHrace.get(h.id)?.dokonceno ? '' : ' · nedohráno'}
                  </div>
                </div>
                {DEMO_MODE && (
                  <a className="btn ghost" href={`/tym/jako-student?hrac=${h.id}`}>
                    Zobrazit jako
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Nový odkaz pro studenta</h2>
        <p className="muted small">
          Když student odkaz ztratí nebo ho poslal dál, vydej mu nový. Starý odkaz tím přestane fungovat.
        </p>
        {novyHrac?.token && (
          <p className="note">
            <strong>{novyHrac.prezdivka}</strong> má nový odkaz: <code>{`${verejnaAdresa}/v/${novyHrac.token}`}</code>. Starý už neplatí.
          </p>
        )}
        {chyba && <p className="note">Nový odkaz se nepodařilo vydat. Zkus to znovu.</p>}
        <form action="/tym/novy-odkaz" method="post">
          <label htmlFor="novy-hrac">Hráč</label>
          <select id="novy-hrac" name="hrac" required defaultValue="">
            <option value="" disabled>
              Vyber hráče
            </option>
            {hraci.map((h) => (
              <option key={h.id} value={h.id}>
                {h.prezdivka} · {h.verejnost ? 'veřejnost' : typeof h.trida === 'object' && h.trida ? h.trida.nazev : ''}
              </option>
            ))}
          </select>
          <button className="btn" type="submit">
            Vydat nový odkaz
          </button>
        </form>
      </section>

      <section className="card">
        <h2>
          Zobrazit jako <span className="tag">SIMULACE</span>
        </h2>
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

function nazevSkoly(h: Hraci) {
  return typeof h.skola === 'object' && h.skola ? h.skola.nazev : ''
}
function nazevTridy(h: Hraci) {
  return typeof h.trida === 'object' && h.trida ? h.trida.nazev : ''
}

function Kpi({ n, l }: { n: number; l: string }) {
  return (
    <div className="card kpi">
      <div className="n">{n}</div>
      <div className="l">{l}</div>
    </div>
  )
}
