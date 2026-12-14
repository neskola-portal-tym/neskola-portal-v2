/**
 * /tym — přehled náboru pro tým IT NeŠkoly. Jen souhrnná čísla, žádný žebříček.
 * V demo režimu navíc náhled „Zobrazit jako student / učitel“.
 */
import { redirect } from 'next/navigation'
import { nactiDalsiKroky, nactiKompetence, pasmoSkore, type Pasmo } from '@/lib/data'
import { KOMPETENCE_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import type { Hraci, Vysledky } from '@/payload-types'
import { HledatHrace, type HracRadek } from '../components/HledatHrace'
import { Faq } from '../components/Faq'
import { KopirovatOdkaz } from '../components/KopirovatOdkaz'
import { Kruh } from '../components/Kruh'
import { Psani } from '../components/Psani'
import { Znacka } from '../components/Znacka'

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
  const [hraciR, vysledkyR, K, kroky] = await Promise.all([
    payload.find({ collection: 'hraci', depth: 1, pagination: false, user, overrideAccess: false, sort: 'prezdivka' }),
    payload.find({ collection: 'vysledky', depth: 0, pagination: false, user, overrideAccess: false }),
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
          <Znacka text="prehled_naboru" />
          <h1><Psani text="Jak si vede nábor" /></h1>
          <p className="lead">
            Souhrn všech hráčů. <strong className="vez">Jen součty a průměry</strong>, žádné pořadí jednotlivců.
          </p>
          <p style={{ margin: '20px 0 0' }}>
            <a className="btn" href="/tym/export">
              Stáhnout tabulku (CSV)
            </a>
          </p>
        </div>
        <aside className="card tym-panel" aria-label="Nábor v kostce">
          <p className="tym-panel-nadpis">Nábor v kostce</p>
          <Kruh hodnota={podilDohralo} text={`${dohrane.length}/${hraci.length}`} velikost="xl" popisek="dohrálo" />
          <p className="tym-panel-pocet">
            <strong>{dohrane.length}</strong> z {hraci.length} hráčů hru dohrálo
          </p>
        </aside>
      </section>

      <ul className="postrehy" aria-label="Postřehy z náboru">
        {nedohralo > 0 && (
          <li className="pozor">
            <span className="po-stitek">Ještě nedohrálo</span>
            <span className="po-hodnota">{nedohralo} hráčů</span>
            <span className="po-text">Připomenout jim hru je nejrychlejší cesta k více dohraným.</span>
          </li>
        )}
        {nejsilnejsi && (
          <li>
            <span className="po-stitek">Nejsilnější kompetence</span>
            <span className="po-hodnota">{K[nejsilnejsi]?.nazev ?? nejsilnejsi}</span>
            <span className="po-text">průměr všech hráčů {kompetenceVsech[nejsilnejsi]} %</span>
          </li>
        )}
        {nejslabsi && (
          <li>
            <span className="po-stitek">Největší prostor k růstu</span>
            <span className="po-hodnota">{K[nejslabsi]?.nazev ?? nejslabsi}</span>
            <span className="po-text">průměr všech hráčů {kompetenceVsech[nejslabsi]} %</span>
          </li>
        )}
      </ul>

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
      {chyba && <p className="note">Nový odkaz se nepodařilo vydat. Zkuste to znovu.</p>}
      <HledatHrace hraci={radky} demo={DEMO_MODE} />

      <section className="grid g2">
        <div className="card" id="tridy">
          <h2>Podle škol a tříd</h2>
          <p className="small muted">První kruh: kolik hráčů z kolika hru dohrálo. Druhý kruh: jejich průměrné skóre.</p>
          <ul className="skupiny">
            {[...skupiny.entries()]
              .sort(([a], [b]) => (a === 'Veřejnost' ? 1 : b === 'Veřejnost' ? -1 : a.localeCompare(b, 'cs')))
              .map(([nazev, hs]) => {
                const d = hs.filter((h) => vysledekHrace.get(h.id)?.dokonceno)
                const [skola, trida] = nazev.includes(' · ') ? nazev.split(' · ') : ['', nazev]
                const podil = hs.length ? Math.round((d.length / hs.length) * 100) : 0
                return (
                  <li key={nazev} className="skupina">
                    <div>
                      {skola && <div className="small muted">{skola}</div>}
                      <strong className="sk-nazev">{trida}</strong>
                    </div>
                    <div className="sk-kruhy">
                      <div>
                        <Kruh hodnota={podil} text={`${d.length}/${hs.length}`} velikost="s" />
                        <small>dohrálo</small>
                      </div>
                      <div>
                        <Kruh hodnota={prumer(d.map((h) => vysledekHrace.get(h.id)?.celkem?.skore))} velikost="s" />
                        <small>průměr</small>
                      </div>
                    </div>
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
              return (
                <div key={k} className="kruh-polozka">
                  <Kruh hodnota={kompetenceVsech[k]} velikost="m" />
                  <strong>{K[k]?.nazev ?? k}</strong>
                </div>
              )
            })}
          </div>
        </div>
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
    odpoved: 'V demo režimu u hráče klikněte na „Zobrazit hráče“. Pohled učitele otevřete v horní nabídce „Zobrazit jako“.',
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
    <div className="card ukazatel">
      <p className="uk-stitek">{l}</p>
      <p className="uk-hodnota">{n}</p>
    </div>
  )
}
