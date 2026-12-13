/**
 * /tym — přehled náboru pro tým IT NeŠkoly. Jen souhrnná čísla, žádný žebříček.
 * V demo režimu navíc náhled „Zobrazit jako student / učitel“.
 */
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { nactiDalsiKroky, nactiKompetence, pasmoSkore, type Pasmo } from '@/lib/data'
import { KOMPETENCE_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import type { Hraci, Vysledky } from '@/payload-types'
import { HledatHrace, type HracRadek } from '../components/HledatHrace'
import { Faq } from '../components/Faq'
import { KopirovatOdkaz } from '../components/KopirovatOdkaz'
import { Kruh } from '../components/Kruh'

export const dynamic = 'force-dynamic'

const prumer = (xs: Array<number | null | undefined>) => {
  const p = xs.filter((x): x is number => typeof x === 'number')
  return p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null
}

export default async function TymPage({ searchParams }: { searchParams: Promise<{ novy?: string; chyba?: string }> }) {
  const { novy, chyba } = await searchParams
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
  // Řádky pro filtr hráčů (jen id, přezdívka, skupina, stav; žádné tokeny)
  const radky: HracRadek[] = hraci.map((h) => ({
    id: h.id,
    prezdivka: h.prezdivka,
    skupina: h.verejnost ? 'Veřejnost' : `${nazevSkoly(h)} · ${nazevTridy(h)}`,
    dokonceno: !!vysledekHrace.get(h.id)?.dokonceno,
  }))
  const verejnaAdresa = process.env.PUBLIC_URL ?? ''
  const kompetenceVsech = Object.fromEntries(
    KOMPETENCE_KLICE.map((k) => [k, prumer(dohrane.map((h) => vysledekHrace.get(h.id)?.kompetence?.[k]?.skore))]),
  ) as Record<KompetenceKlic, number | null>

  const podilDohralo = hraci.length ? Math.round((dohrane.length / hraci.length) * 100) : 0
  const nedohralo = hraci.length - dohrane.length
  const poradi = KOMPETENCE_KLICE.filter((k) => typeof kompetenceVsech[k] === 'number').sort((a, b) => (kompetenceVsech[b] ?? 0) - (kompetenceVsech[a] ?? 0))
  const nejsilnejsi = poradi[0]
  const nejslabsi = poradi.length > 1 ? poradi[poradi.length - 1] : undefined

  return (
    <div className="stack">
      {/* ===== HERO: nadpis, CSV a panel „Nábor v kostce“ ===== */}
      <section className="tym-hero">
        <div>
          <div className="bar" />
          <h1>Jak si vede nábor</h1>
          <p className="lead">Souhrn všech hráčů. Jen součty a průměry, žádné pořadí jednotlivců.</p>
          <p style={{ margin: '16px 0 0' }}>
            <a className="btn" href="/tym/export">
              Stáhnout tabulku (CSV)
            </a>
          </p>
        </div>
        <aside className="card tym-panel" aria-label="Nábor v kostce">
          <p className="small muted" style={{ margin: 0 }}>Nábor v kostce</p>
          <div className="tym-panel-n">{podilDohralo} %</div>
          <p style={{ margin: '0 0 12px' }}>hráčů hru dohrálo ({dohrane.length} z {hraci.length})</p>
          <div className="track" role="img" aria-label={`Dohrálo ${podilDohralo} %`}>
            <div className="fill" style={{ width: `${podilDohralo}%`, background: 'var(--brand)' }} />
          </div>
          <ul className="tym-panel-seznam">
            {nedohralo > 0 && (
              <li>
                <strong>{nedohralo}</strong> hráčů ještě nedohrálo. Připomenout jim hru je nejrychlejší cesta, jak zvýšit počet dohraných.
              </li>
            )}
            {nejsilnejsi && (
              <li>
                Nejsilnější kompetence hráčů: <strong>{K[nejsilnejsi]?.nazev ?? nejsilnejsi}</strong> ({kompetenceVsech[nejsilnejsi]} %)
              </li>
            )}
            {nejslabsi && (
              <li>
                Největší prostor k růstu: <strong>{K[nejslabsi]?.nazev ?? nejslabsi}</strong> ({kompetenceVsech[nejslabsi]} %)
              </li>
            )}
          </ul>
        </aside>
      </section>

      <div className="grid g4">
        <Kpi n={hraci.length} l="hráčů celkem" />
        <Kpi n={dohrane.length} l="hru dohrálo" />
        <Kpi n={hraci.length - dohrane.length} l="ještě nedohrálo" />
        <Kpi n={hraci.filter((h) => h.verejnost).length} l="z veřejnosti" />
      </div>

      {/* ===== HRÁČI: filtr, Zobrazit jako, nový odkaz (seznam až po zadání filtru) ===== */}
      {novyHrac?.token && (
        <p className="note" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span>
            <strong>{novyHrac.prezdivka}</strong> má nový odkaz: <code>{`${verejnaAdresa}/v/${novyHrac.token}`}</code>. Starý už neplatí.
          </span>
          <KopirovatOdkaz odkaz={`${verejnaAdresa}/v/${novyHrac.token}`} />
        </p>
      )}
      {chyba && <p className="note">Nový odkaz se nepodařilo vydat. Zkus to znovu.</p>}
      <HledatHrace hraci={radky} demo={DEMO_MODE} />

      <section className="grid g2">
        <div className="card" id="tridy">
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
        <div className="card" id="kompetence">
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

      <section className="card" id="ucitel">
        <h2>Zobrazit jako učitel</h2>
        {DEMO_MODE ? (
          <div className="demo">
            {ucitelR.docs.map((u) => (
              <Link key={u.id} className="lnk" href={`/tym/jako-ucitel/${u.id}`}>
                {u.email}
                {typeof u.skola === 'object' && u.skola ? ` · ${u.skola.nazev}` : ''}
              </Link>
            ))}
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Náhled je vypnutý, protože aplikace neběží v demo režimu (DEMO_MODE=false).
          </p>
        )}
      </section>

      <Faq polozky={FAQ_TYM} />
    </div>
  )
}

const FAQ_TYM = [
  {
    otazka: 'Jak vydám hráči nový odkaz?',
    odpoved: 'V kartě „Najít hráče“ vyhledejte přezdívku, třídu nebo stav a u hráče klikněte na „Nový odkaz“. Starý odkaz přestane platit a nový si zkopírujete a pošlete škole nebo učiteli.',
  },
  {
    otazka: 'Co když chce učitel poslat odkaz žákovi, který hru nedohrál?',
    odpoved: 'Učitel nevidí jména ani odkazy, jen počet nedohraných. Napíše vám přes kontakt v patičce a vy vydáte nový odkaz konkrétnímu hráči.',
  },
  {
    otazka: 'Jak vidím, co vidí student nebo učitel?',
    odpoved: 'V demo režimu u hráče klikněte na „Zobrazit hráče“. Pohled učitele otevřete v kartě „Zobrazit jako učitel“ dole.',
  },
  {
    otazka: 'Proč tu není žebříček hráčů?',
    odpoved: 'Výsledky jsou mapa silných stránek, ne soutěž. Vidíte jen součty, průměry a pásma, nikdy pořadí jednotlivců.',
  },
  {
    otazka: 'Co obsahuje CSV tabulka?',
    odpoved: 'Pro každou školu a třídu počet hráčů, kolik jich dohrálo, průměrné skóre a průměry kompetencí. Bez jmen a odkazů. U malých tříd je „málo dat“.',
  },
]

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
