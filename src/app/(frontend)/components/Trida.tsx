import type { ReactNode } from 'react'
import Link from 'next/link'
import { DALSI_KOLO, HRA_ODKAZ, KONTAKT } from '@/lib/kontakt'
import { type Odpadani, type Pasmo, type SouhrnSkoly, type SouhrnTridy } from '@/lib/data'
import { KOMPETENCE_KLICE, MIN_HRACU_SOUHRN, type KompetenceKlic } from '@/lib/hra'
import type { RozlozeniPasma } from '@/lib/rozlozeni'
import type { Kompetence } from '@/payload-types'
import { Faq } from './Faq'
import { Psani } from './Psani'
import { StahnoutPdf } from './StahnoutPdf'
import { Znacka } from './Znacka'
import { Pruhy } from './Pruhy'
import { Radar } from './Radar'
import { Kruh } from './Kruh'
import { PripomenutHru } from './PripomenutHru'

type Props = {
  nazev: string
  skola?: string | null
  souhrn: SouhrnTridy
  prumer: { celkem: number | null; kompetence: Record<KompetenceKlic, number | null> }
  K: Record<KompetenceKlic, Kompetence>
  pasma: Pasmo[]
  /** Rozložení žáků do pásem (jen od MIN_HRACU_SOUHRN hráčů, jinak null). */
  rozlozeni?: RozlozeniPasma | null
  /** Odkaz na bootcamp IT NeŠkoly (z /admin → Další kroky); bez něj se tlačítko neukáže. */
  bootcampOdkaz?: string | null
  /** Nepoužito (štítek SIMULACE je jen v horní liště), nechává se kvůli stávajícím stránkám. */
  demo?: boolean
}

const FAQ_UCITEL = [
  {
    otazka: 'Co znamenají pásma (Výjimečná silná stránka, Silná stránka…)?',
    odpoved: <>Pásmo říká, <strong>kde se výsledek nachází</strong> na stupnici 0 až 100 %. Slouží jako <strong>mapa silných stránek</strong> a prostoru k růstu. Není to známka a není to pořadí.</>,
  },
  {
    otazka: 'Proč nevidím jména a výsledky jednotlivých žáků?',
    odpoved: <>Jednotlivé výsledky patří <strong>žákovi</strong>: každý má vlastní odkaz v e-mailu. Vám ukazujeme <strong>jen souhrn třídy</strong>, a to až od několika hráčů, aby se z čísel nedalo poznat, kdo je kdo.</>,
  },
  {
    otazka: 'Proč se u třídy píše „Málo dat“?',
    odpoved: <>Souhrn ukazujeme <strong>od pěti žáků</strong>, kteří hru dohráli. U menší skupiny by se z průměru dal poznat konkrétní žák. Až hru dohraje víc žáků, souhrn se ukáže sám.</>,
  },
  {
    otazka: 'Jak mám s výsledky pracovat?',
    odpoved: 'Rozbalte nahoře „Doporučení“. Najdete tam konkrétní kroky pro třídnickou hodinu a tipy, jak navázat na silné stránky třídy.',
  },
  {
    otazka: 'Jak připomenu hru žákům, kteří ji nedohráli?',
    odpoved: <>Nevidíte, kdo hru nedohrál, a tak je to správně. U třídy najdete <strong>hotovou zprávu pro celou třídu</strong>, kterou si zkopírujete a pošlete všem.</>,
  },
  {
    otazka: 'Může učitel poslat žákovi nový odkaz?',
    odpoved: 'Ne. Odkaz otevírá osobní výsledek žáka, proto ho vydává jen tým IT NeŠkoly. Stačí napsat přes kontakt dole.',
  },
]

/** Karta třídy v přehledu učitele. Pod prahem jen „málo dat“, žádná čísla. */
export function KartaTridy({ nazev, skola, souhrn, odkaz }: { nazev: string; skola?: string | null; souhrn: SouhrnTridy; odkaz: string }) {
  return (
    <div className="card">
      <p className="small muted" style={{ margin: 0 }}>{skola}</p>
      <h2>Třída {nazev}</h2>
      {souhrn.stav === 'ok' ? (
        <>
          <div className="grid g4" style={{ gap: 10, alignItems: 'center' }}>
            <div className="kpi">
              <Kruh hodnota={podil(souhrn.pocetDohralo, souhrn.pocetHracu)} />
              <div className="l">hru dohrálo ({souhrn.pocetDohralo} z {souhrn.pocetHracu})</div>
            </div>
            <div className="kpi">
              <Kruh hodnota={souhrn.celkem} />
              <div className="l">průměrné skóre</div>
            </div>
          </div>
          <Link className="btn" href={odkaz} style={{ marginTop: 16 }}>
            Otevřít souhrn
          </Link>
        </>
      ) : (
        <p className="note" style={{ margin: 0 }}>
          <strong>Málo dat.</strong> Souhrn ukážeme, až hru dohraje aspoň {MIN_HRACU_SOUHRN} hráčů. Chráníme tím soukromí jednotlivců.
        </p>
      )}
    </div>
  )
}

/** Detail třídy: průměry za třídu proti průměru všech hráčů + tipy k interpretaci. */
export function DetailTridy({ nazev, skola, souhrn, prumer, K, pasma, rozlozeni, bootcampOdkaz }: Props) {
  if (souhrn.stav !== 'ok') {
    return (
      <div className="stack">
        <div>
          <Znacka text={`trida_${nazev.toLowerCase().replace(/[^a-z0-9]/g, '')}`} />
          <p className="muted" style={{ margin: 0 }}>{skola}</p>
          <h1><Psani text={`Třída ${nazev}`} /></h1>
        </div>
        <p className="note">
          <strong>Málo dat.</strong> Hru zatím dohrálo méně než {MIN_HRACU_SOUHRN} hráčů, takže souhrn neukazujeme. Z tak malé skupiny by šlo poznat konkrétní žáky.
        </p>
      </div>
    )
  }

  const serazene = [...KOMPETENCE_KLICE].sort((a, b) => (souhrn.kompetence[b] ?? 0) - (souhrn.kompetence[a] ?? 0))
  const silna = serazene[0]
  const rozvoj = serazene[serazene.length - 1]
  const nedohralo = souhrn.pocetHracu - souhrn.pocetDohralo
  // Rozdíl třídy proti průměru všech hráčů v procentních bodech (jen když máme obě čísla)
  const rozdily = KOMPETENCE_KLICE.flatMap((k) => {
    const a = souhrn.kompetence[k]
    const b = prumer.kompetence[k]
    return typeof a === 'number' && typeof b === 'number' ? [{ k, d: Math.round(a - b) }] : []
  })
  const vynika = rozdily.filter((r) => r.d >= 3).sort((a, b) => b.d - a.d)
  const poslit = rozdily.filter((r) => r.d <= -3).sort((a, b) => a.d - b.d)
  const popisky = Object.fromEntries(KOMPETENCE_KLICE.map((k) => [k, K[k]?.nazev ?? k])) as Record<KompetenceKlic, string>

  return (
    <div className="stack">
      <section className="hero-sekce trida-hero">
        <div>
          <Znacka text={`trida_${nazev.toLowerCase().replace(/[^a-z0-9]/g, '')}`} />
          <p className="hero-nad">{skola}</p>
          <h1><Psani text={`Třída ${nazev}: souhrn výsledků`} /></h1>
          <p className="lead">
            Silná stránka třídy je <strong className="vez">{K[silna]?.nazev?.toLowerCase()}</strong>. Nejvíc prostoru růst má{' '}
            <strong className="vez">{K[rozvoj]?.nazev?.toLowerCase()}</strong>. Jen souhrn, žádná jména.
          </p>
          <p className="hero-akce">
            <StahnoutPdf />
            <span className="small muted">Souhrn, grafy a doporučení na jednom místě. Hodí se na poradu nebo do třídnice.</span>
          </p>
          <p className="jen-tisk small">Vytištěno z Portálu výsledků náborové hry IT NeŠkoly · {new Date().toLocaleDateString('cs-CZ')} · jen souhrn třídy, bez jmen</p>
        </div>
        <aside className="card hero-panel" aria-label="Třída v kostce">
          <p className="hero-panel-nadpis">Průměrné skóre třídy</p>
          <Kruh hodnota={souhrn.celkem} velikost="xl" popisek="třída" />
          <p className="hero-panel-pod">
            průměr všech hráčů <strong>{prumer.celkem ?? '–'} %</strong>
          </p>
        </aside>
      </section>

      <Doporuceni
        silna={K[silna] ? { nazev: K[silna].nazev, krok: K[silna].kroky?.[0]?.text } : undefined}
        rozvoj={K[rozvoj] ? { nazev: K[rozvoj].nazev, krok: K[rozvoj].kroky?.[0]?.text } : undefined}
      />

      <div className="grid g4 ukazatele">
        <Ukazatel
          stitek="Hru dohrálo"
          pod={`${souhrn.pocetDohralo} z ${souhrn.pocetHracu} žáků`}
          kruh={<Kruh hodnota={podil(souhrn.pocetDohralo, souhrn.pocetHracu)} velikost="m" />}
        />
        <Ukazatel stitek="Průměr třídy" pod="celkové skóre třídy" kruh={<Kruh hodnota={souhrn.celkem} velikost="m" />} />
        <Ukazatel stitek="Průměr všech hráčů" pod="pro srovnání" kruh={<Kruh hodnota={prumer.celkem} velikost="m" />} />
        <Ukazatel stitek="Silná stránka třídy" pod={K[silna]?.nazev ?? ''} kruh={<Kruh hodnota={souhrn.kompetence[silna]} velikost="m" />} />
      </div>

      {/* Jedna karta: pásma (kolik žáků kde) + dovednosti třídy */}
      <section className="card prehled-tridy" id="pasma">
        <h2>Jak jsou na tom žáci</h2>
        <div className="prehled-grid">
          <div>
            <h3>Kolik žáků je v jakém pásmu</h3>
            <p className="muted small">Jen počty, žádná jména. Není to známka ani pořadí.</p>
            {rozlozeni && rozlozeni.some((p) => p.pocet > 0) ? (
              <RozlozeniGraf rozlozeni={rozlozeni} pocetHracu={souhrn.pocetHracu} />
            ) : (
              <p className="muted">Zatím žádná data.</p>
            )}
          </div>
          <div id="dovednosti">
            <h3>V čem je třída silná</h3>
            <p className="muted small">Průměr třídy po dovednostech. Čárka je průměr všech hráčů.</p>
            <Pruhy
              pasma={pasma}
              legendaJa="Průměr třídy"
              legendaPrumer="Průměr všech hráčů"
              radky={KOMPETENCE_KLICE.map((k) => ({ label: K[k]?.nazev ?? k, v: souhrn.kompetence[k], avg: prumer.kompetence[k] }))}
            />
            {rozdily.length > 0 && (() => {
              const serRozdil = [...rozdily].sort((a, b) => b.d - a.d)
              const nej = serRozdil[0]
              const min = serRozdil[serRozdil.length - 1]
              return (
                <div className="srovnani-mini">
                  <div>
                    <span className="dov-label">Nejvíc nad průměrem</span>
                    <b>{K[nej.k]?.nazev}</b>
                    <span className={`chip ${nej.d >= 0 ? 'ok' : 'dev'}`}>{nej.d >= 0 ? '+' : '−'}{Math.abs(nej.d)} b.</span>
                  </div>
                  <div>
                    <span className="dov-label">Nejvíc pod průměrem</span>
                    <b>{K[min.k]?.nazev}</b>
                    <span className={`chip ${min.d >= 0 ? 'ok' : 'dev'}`}>{min.d >= 0 ? '+' : '−'}{Math.abs(min.d)} b.</span>
                  </div>
                  <p className="small muted" style={{ gridColumn: '1 / -1', margin: 0 }}>b. = procentní body proti průměru všech hráčů.</p>
                </div>
              )
            })()}
          </div>
        </div>
      </section>

      <section className="grid g2">
        <div className="card radar-karta">
          <h2>Profil třídy</h2>
          <p className="muted small">Zelená plocha je třída, čárkovaná čára průměr všech hráčů.</p>
          <Radar
            popis="Paprskový graf kompetencí třídy"
            popisky={popisky}
            rady={[
              { trida: 'prumer', hodnoty: prumer.kompetence },
              { trida: 'ja', hodnoty: souhrn.kompetence },
            ]}
          />
          <div className="legend">
            <span><i className="me" />třída</span>
            <span><i className="av" />průměr všech hráčů</span>
          </div>
        </div>
        <div className="stack" style={{ gap: 16 }}>
          <div className="tipbox">
            <h3>Silná stránka třídy: {K[silna]?.nazev}</h3>
            <p style={{ margin: 0 }}>V průměru třídy vychází nejvýš. Žáci, kterým to jde, si ve výsledku přečtou:</p>
            <blockquote className="citat">{K[silna]?.silnaStranka}</blockquote>
          </div>
          <div className="tipbox rozvoj">
            <h3>Prostor k rozvoji: {K[rozvoj]?.nazev}</h3>
            <p style={{ margin: 0 }}>Tady má třída nejvíc prostoru růst. Žáci dostávají tip:</p>
            <blockquote className="citat rozvoj">{K[rozvoj]?.tip}</blockquote>
          </div>
        </div>
      </section>

      {(vynika.length > 0 || poslit.length > 0) && (
        <section className="stack srovnani-sekce" style={{ gap: 14 }}>
          <div>
            <p className="kicker">Srovnání s průměrem</p>
            <h2>Čím se třída liší od ostatních</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Porovnáváme průměr vaší třídy s průměrem všech hráčů. <strong>b. = procentní body</strong>: o kolik je skóre třídy výš (+) nebo níž (−).
              Rozdíl do 3 b. neřešíme, je to běžný rozptyl.
            </p>
          </div>
          <div className="grid g2 srovnani">
          <div className="tipbox">
            <h3>Čím třída vyniká</h3>
            <p className="small muted" style={{ marginTop: 0 }}>Nad průměrem všech hráčů.</p>
            {vynika.length === 0 ? (
              <p className="prazdno">Žádná dovednost se výrazně nevymyká nad průměr.</p>
            ) : (
              <ul className="dov-tipy">
                {vynika.map((r) => (
                  <li key={r.k}>
                    <div className="dov-hlava">
                      <strong>{K[r.k]?.nazev ?? r.k}</strong>
                      <span className="chip ok">+{r.d} b.</span>
                    </div>
                    {K[r.k]?.kroky?.[0]?.text && (
                      <p>
                        <span className="dov-label">Na čem stavět</span>
                        {K[r.k].kroky?.[0]?.text}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="tipbox rozvoj">
            <h3>Co by pomohlo posílit</h3>
            <p className="small muted" style={{ marginTop: 0 }}>Pod průměrem všech hráčů.</p>
            {poslit.length === 0 ? (
              <p className="prazdno">Žádná dovednost výrazně nezaostává za průměrem.</p>
            ) : (
              <ul className="dov-tipy rozvoj">
                {poslit.map((r) => (
                  <li key={r.k}>
                    <div className="dov-hlava">
                      <strong>{K[r.k]?.nazev ?? r.k}</strong>
                      <span className="chip dev">−{Math.abs(r.d)} b.</span>
                    </div>
                    {K[r.k]?.kroky?.[0]?.text && (
                      <p>
                        <span className="dov-label">Co zkusit</span>
                        {K[r.k].kroky?.[0]?.text}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          </div>
        </section>
      )}


      <OdpadaniTridy odpadani={souhrn.odpadani} pocetHracu={souhrn.pocetHracu} nedohralo={nedohralo} />

      <Faq polozky={FAQ_UCITEL} />

      {/* Šedá výzva: co dál se třídou + kontakt na IT NeŠkolu (odkaz z /admin → Další kroky) */}
      <aside className="cta" id="co-dal">
        <h2>Co dál se třídou?</h2>
        <p>
          <strong>Druhé kolo hry{DALSI_KOLO.termin ? ` (${DALSI_KOLO.termin})` : ''}:</strong> třída si hru zahraje znovu a uvidíte, jak se posunula. Souhrn bude zase jen za celou třídu.
        </p>
        <p>
          Žáky, které hra zaujala, můžete nasměrovat dál. Ukažte jim na třídnické hodině, co se učí na bootcampu IT NeŠkoly, a zeptejte se, co by je bavilo
          zkusit.
        </p>
        {bootcampOdkaz && (
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', margin: 0 }}>
            <a className="btn light" href={bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Podívat se na IT NeŠkolu
            </a>
          </p>
        )}
        {(KONTAKT.email || KONTAKT.telefon) && (
          <p className="kontakt">
            <strong>Máte problém nebo dotaz k výsledkům třídy?</strong> Napište nám
            {KONTAKT.email && (
              <>
                {' '}na <a href={`mailto:${KONTAKT.email}`}>{KONTAKT.email}</a>
              </>
            )}
            {KONTAKT.telefon && (
              <>
                {' '}nebo zavolejte na <a href={`tel:${KONTAKT.telefon.replace(/\s/g, '')}`}>{KONTAKT.telefon}</a>
              </>
            )}
            .
          </p>
        )}
      </aside>
    </div>
  )
}

/** Pruh rozdělený na pásma: kolik žáků třídy je ve kterém pásmu celkového skóre. Jen počty. */
function RozlozeniGraf({ rozlozeni, pocetHracu }: { rozlozeni: RozlozeniPasma; pocetHracu: number }) {
  const celkem = rozlozeni.reduce((s, p) => s + p.pocet, 0)
  const nizsi = rozlozeni.slice(2).reduce((s, p) => s + p.pocet, 0)
  const zak = (n: number) => (n === 1 ? 'žák' : n >= 2 && n <= 4 ? 'žáci' : 'žáků')
  return (
    <>
      <div className="rozlozeni-kolac">
        <div
          className="kolac"
          role="img"
          aria-label={rozlozeni.map((p) => `${p.nazev}: ${p.pocet} ${zak(p.pocet)}`).join(', ')}
          style={{ background: kolacGradient(rozlozeni) }}
        >
          <span className="kolac-in">
            <b>{celkem}</b>
            <small>{zak(celkem)}</small>
          </span>
        </div>
        <ul className="kolac-legenda" role="list">
          {rozlozeni.map((p) => (
            <li key={p.nazev} className={p.pocet === 0 ? 'nula' : ''}>
              <i className={`bod ${p.barva}`} />
              <span className="kl-nazev">{p.nazev}</span>
              <b className={`kl-n ${p.barva}`}>
                {p.pocet} <small>{zak(p.pocet)}</small>
              </b>
            </li>
          ))}
        </ul>
      </div>
      <p className="k-cemu">
        <span className="dov-label">K čemu to je</span>
        {nizsi * 2 >= celkem
          ? 'Většina žáků je v nižších pásmech. Ukažte jim, že rozvoj je normální: u většiny jde o začátek, ne o limit.'
          : 'Většina žáků je v silnějších pásmech. Povzbuďte je, ať své silné stránky využijí třeba v projektu.'}
      </p>
    </>
  )
}

/** Doporučení pro učitele: nahoře na stránce, schovatelné. */
function Doporuceni({ silna, rozvoj, otevrene = false }: { silna?: { nazev: string; krok?: string }; rozvoj?: { nazev: string; krok?: string }; otevrene?: boolean }) {
  return (
    <details className="doporuceni" id="doporuceni" open={otevrene}>
      <summary>
        <span className="dop-ikona" aria-hidden="true">i</span>
        <span className="dop-nadpis">
          Doporučení: jak s výsledky pracovat
          <small>Co zkusit se třídou a jak čísla číst</small>
        </span>
        <span className="dop-toggle" aria-hidden="true" />
      </summary>
      <div className="doporuceni-obsah">
        {(silna?.krok || rozvoj?.krok) && (
          <>
            <h3>Co zkusit se třídou</h3>
            <ul className="kroky">
              {silna?.krok && (
                <li>
                  <strong>Stavte na síle ({silna.nazev}):</strong> {silna.krok}
                </li>
              )}
              {rozvoj?.krok && (
                <li>
                  <strong>Posuňte slabší místo ({rozvoj.nazev}):</strong> {rozvoj.krok}
                </li>
              )}
              <li>
                <strong>Na třídnické hodině:</strong> zeptejte se, co žáky ve hře bavilo nejvíc a co je překvapilo.
              </li>
            </ul>
          </>
        )}
        <h3>Jak výsledky číst</h3>
        <ul className="kroky">
          <li>Je to průměr skupiny, ne hodnocení žáků. Nepoužívejte ho ke známkování.</li>
          <li>Rozdíl pár procent od průměru je běžný a nic neznamená.</li>
          <li>Nejlépe poslouží jako začátek rozhovoru se třídou o tom, co je baví a co jim jde.</li>
          <li>Jednotlivé výsledky nevidíte záměrně. Každý žák má svůj výsledek ve vlastním odkazu.</li>
        </ul>
      </div>
    </details>
  )
}

/** Kde žáci odpadají: kolik hráčů třídy dokončilo který akt hry. */
function OdpadaniTridy({ odpadani, pocetHracu, nedohralo }: { odpadani: Odpadani; pocetHracu: number; nedohralo: number }) {
  const nejvetsiPropad = odpadani.reduce(
    (nej, a, i) => {
      const pred = i === 0 ? pocetHracu : odpadani[i - 1].dokoncilo
      return pred - a.dokoncilo > nej.rozdil ? { akt: a.akt, rozdil: pred - a.dokoncilo } : nej
    },
    { akt: '', rozdil: 0 },
  )
  const zak = (n: number) => (n === 1 ? 'žák' : n >= 2 && n <= 4 ? 'žáci' : 'žáků')
  return (
    <section className="odpad" id="odpadani" aria-labelledby="odpad-nadpis">
      <p className="kicker">Dohrání hry</p>
      <h2 id="odpad-nadpis">Kde žáci odpadají a co s tím</h2>
      <div className="odpad-grid">
        <div>
          <p className="muted small">Kolik žáků dokončilo jednotlivé akty hry.</p>
          <ul className="odpad-akty" role="list">
            {odpadani.map((a) => {
              const pct = pocetHracu ? Math.round((a.dokoncilo / pocetHracu) * 100) : 0
              return (
                <li key={a.akt}>
                  <span className="oa-nazev">{a.akt}</span>
                  <span className="oa-track" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <span className="oa-n">
                    {a.dokoncilo}/{pocetHracu}
                  </span>
                </li>
              )
            })}
          </ul>
          {nejvetsiPropad.rozdil > 0 && (
            <p className="small" style={{ margin: '12px 0 0' }}>
              Nejvíc žáků skončí v části <strong className="oranz">{nejvetsiPropad.akt}</strong>. Tady pomůže dát třídě čas v hodině.
            </p>
          )}
        </div>
        <div className="odpad-info">
          <span className="odpad-cislo">{nedohralo}</span>
          <span className="odpad-popis">
            {nedohralo === 0 ? 'Hru dohráli všichni.' : `${zak(nedohralo)} ještě hru nedohrál${nedohralo === 1 ? '' : 'o'}`}
          </span>
          {nedohralo > 0 && <p className="small muted" style={{ margin: '8px 0 0' }}>Kdo to je, nevidíte. Je to záměr kvůli soukromí.</p>}
        </div>
      </div>
      {nedohralo > 0 && (
        <>
          <ol className="kroky-karty">
            <li>
              <strong>Připomeňte hru celé třídě.</strong>
              <span>Použijte hotovou zprávu níže. Nikoho tím nevyzdvihujete.</span>
            </li>
            <li>
              <strong>Dejte třídě chvíli v hodině.</strong>
              <span>Hlavně v aktu, kde žáci nejvíc končí.</span>
            </li>
            <li>
              <strong>Ztracený odkaz řeší tým.</strong>
              <span>
                Napište přes <a href="#kontakt">kontakt dole</a>, vydáme nový.
              </span>
            </li>
          </ol>
          <div className="nedohrali-zprava">
            <PripomenutHru odkaz={HRA_ODKAZ} />
          </div>
        </>
      )}
    </section>
  )
}

/** Karta celé školy v přehledu učitele. Pod prahem nebo při riziku dopočítání bez čísel. */
export function KartaSkoly({ nazev, souhrn }: { nazev: string; souhrn: SouhrnSkoly }) {
  return (
    <div className="card">
      <p className="small muted" style={{ margin: 0 }}>Celá škola</p>
      <h2>{nazev}</h2>
      {souhrn.stav === 'ok' ? (
        <div className="grid g4" style={{ gap: 10, alignItems: 'center' }}>
          <div className="kpi">
            <Kruh hodnota={podil(souhrn.pocetDohralo, souhrn.pocetHracu)} />
            <div className="l">hru dohrálo ({souhrn.pocetDohralo} z {souhrn.pocetHracu})</div>
          </div>
          <div className="kpi">
            <Kruh hodnota={souhrn.celkem} />
            <div className="l">průměrné skóre školy</div>
          </div>
          <div className="kpi">
            <Kruh hodnota={souhrn.prumerSkol?.celkem} />
            <div className="l">průměr všech škol</div>
          </div>
        </div>
      ) : souhrn.stav === 'malo-dat' && souhrn.duvod === 'dopocitani' ? (
        <p className="note" style={{ margin: 0 }}>
          <strong>Souhrn celé školy zatím neukazujeme.</strong> Mimo třídy, které už mají souhrn, je ve škole jen pár hráčů. Kdybychom ukázali výsledek celé školy, šlo by od něj odečíst výsledky tříd a dopočítat, jak dopadli ti dva tři žáci mimo ně. Chráníme tak soukromí. Souhrn školy se ukáže, jakmile bude ve škole dost hráčů.
        </p>
      ) : (
        <p className="note" style={{ margin: 0 }}>
          <strong>Málo dat.</strong> Souhrn školy ukážeme, až hru dohraje aspoň {MIN_HRACU_SOUHRN} hráčů.
        </p>
      )}
    </div>
  )
}

/** Přehled tříd učitele (sdílí /ucitel a náhled týmu). */
export function PrehledTrid({
  tridy,
  skola,
  odkaz,
}: {
  tridy: Array<{ id: number; nazev: string; kod: string; skola: string | null; skolaKod: string | null; souhrn: SouhrnTridy }>
  skola?: { nazev: string; souhrn: SouhrnSkoly } | null
  odkaz: (t: { kod: string; skolaKod: string | null }) => string
}) {
  return (
    <div className="stack">
      <section className="hero-sekce trida-hero">
        <div>
          <Znacka text="moje_tridy" />
          <h1><Psani text="Moje třídy" /></h1>
          <p className="lead">
            Souhrny výsledků náborové hry za vaše třídy. <strong className="vez">Jen celé třídy</strong>, jednotlivé žáky ani pořadí neukazujeme.
          </p>
        </div>
        {(() => {
          const ok = tridy.filter((t) => t.souhrn.stav === 'ok') as Array<{ souhrn: Extract<SouhrnTridy, { stav: 'ok' }> }>
          const hraci = ok.reduce((a, t) => a + t.souhrn.pocetHracu, 0)
          const dohralo = ok.reduce((a, t) => a + t.souhrn.pocetDohralo, 0)
          // Průměrné skóre tříd: vážené počtem žáků, kteří hru dohráli
          const sOk = ok.filter((t) => typeof t.souhrn.celkem === 'number')
          const vahy = sOk.reduce((a, t) => a + t.souhrn.pocetDohralo, 0)
          const prumerTrid = vahy ? Math.round(sOk.reduce((a, t) => a + (t.souhrn.celkem ?? 0) * t.souhrn.pocetDohralo, 0) / vahy) : null
          return (
            <aside className="card hero-panel" aria-label="Jak si vedou vaše třídy">
              <p className="hero-panel-nadpis">Jak si vedou vaše třídy</p>
              <Kruh hodnota={prumerTrid} velikost="xl" popisek="průměr" />
              <p className="hero-panel-pod">
                průměrné skóre žáků · hru dohrálo <strong>{dohralo}/{hraci}</strong>
              </p>
            </aside>
          )
        })()}
      </section>
      <Doporuceni />
      {skola && <KartaSkoly nazev={skola.nazev} souhrn={skola.souhrn} />}
      {tridy.length === 0 ? (
        <p className="note">Zatím nemáte přiřazenou žádnou třídu. Ozvěte se týmu IT NeŠkoly.</p>
      ) : (
        <div className="grid g2">
          {tridy.map((t) => (
            <KartaTridy key={t.id} nazev={t.nazev} skola={t.skola} souhrn={t.souhrn} odkaz={odkaz(t)} />
          ))}
        </div>
      )}
      <Faq polozky={FAQ_UCITEL} />
    </div>
  )
}

function podil(d: number, n: number): number {
  return n ? Math.round((d / n) * 100) : 0
}

function pasmoPro(v: number | null | undefined, pasma: Pasmo[]): string | undefined {
  if (typeof v !== 'number') return undefined
  return [...pasma].sort((a, b) => b.odSkore - a.odSkore).find((p) => v >= p.odSkore)?.barva
}

/** Moderní dlaždice s číslem: štítek nahoře, velké číslo, krátké vysvětlení. */
function Ukazatel({ stitek, hodnota, pod, pasmo, kruh, children }: { stitek: string; hodnota?: string; pod?: string; pasmo?: string; kruh?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`card ukazatel ${pasmo ?? ''}`}>
      <p className="uk-stitek">{stitek}</p>
      {kruh ?? <p className="uk-hodnota">{hodnota}</p>}
      {children}
      {pod && <p className="uk-pod">{pod}</p>}
    </div>
  )
}

const BARVA_VAR: Record<string, string> = { top: '#2f5f17', ok: '#70b746', mid: '#e2b33a', dev: '#e8854a' }

/** Kruhový graf z pásem (conic-gradient). Mezi díly je malá mezera. */
function kolacGradient(rozlozeni: RozlozeniPasma): string {
  const celkem = rozlozeni.reduce((a, p) => a + p.pocet, 0)
  if (!celkem) return '#e3e5df'
  let od = 0
  const casti: string[] = []
  for (const p of rozlozeni) {
    if (!p.pocet) continue
    const doP = od + (p.pocet / celkem) * 360
    casti.push(`${BARVA_VAR[p.barva] ?? '#b7b7b7'} ${od}deg ${doP - 1.5}deg`, `transparent ${doP - 1.5}deg ${doP}deg`)
    od = doP
  }
  return `conic-gradient(${casti.join(', ')})`
}
