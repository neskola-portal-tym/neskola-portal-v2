import Link from 'next/link'
import { KONTAKT } from '@/lib/kontakt'
import { BARVY_PASEM, type Odpadani, type Pasmo, type SouhrnSkoly, type SouhrnTridy } from '@/lib/data'
import { KOMPETENCE_KLICE, MIN_HRACU_SOUHRN, type KompetenceKlic } from '@/lib/hra'
import type { RozlozeniPasma } from '@/lib/rozlozeni'
import type { Kompetence } from '@/payload-types'
import { Pruhy } from './Pruhy'
import { Kruh } from './Kruh'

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
  /** Demo režim: u odkazu se ukáže štítek SIMULACE. */
  demo?: boolean
}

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
              <div className="n">{souhrn.pocetDohralo}</div>
              <div className="l">dohrálo z {souhrn.pocetHracu}</div>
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
export function DetailTridy({ nazev, skola, souhrn, prumer, K, pasma, rozlozeni, bootcampOdkaz, demo }: Props) {
  if (souhrn.stav !== 'ok') {
    return (
      <div className="stack">
        <div>
          <div className="bar" />
          <p className="muted" style={{ margin: 0 }}>{skola}</p>
          <h1>Třída {nazev}</h1>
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

  return (
    <div className="stack">
      <div>
        <div className="bar" />
        <p className="muted" style={{ margin: 0 }}>{skola}</p>
        <h1>Třída {nazev}: souhrn výsledků</h1>
      </div>

      <Doporuceni
        silna={K[silna] ? { nazev: K[silna].nazev, krok: K[silna].kroky?.[0]?.text } : undefined}
        rozvoj={K[rozvoj] ? { nazev: K[rozvoj].nazev, krok: K[rozvoj].kroky?.[0]?.text } : undefined}
      />

      <div className="grid g4">
        <div className="card kpi">
          <div className="n">{souhrn.pocetHracu}</div>
          <div className="l">hráčů ze třídy</div>
        </div>
        <div className="card kpi">
          <div className="n">{souhrn.pocetDohralo}</div>
          <div className="l">hru dohrálo</div>
        </div>
        <div className="card kpi">
          <Kruh hodnota={souhrn.celkem} />
          <div className="l">průměrné skóre třídy</div>
        </div>
        <div className="card kpi">
          <Kruh hodnota={prumer.celkem} />
          <div className="l">průměr všech hráčů</div>
        </div>
      </div>

      {/* Graf pásem: kolik žáků je v jakém pásmu (jen počty, bez jmen) */}
      {rozlozeni && rozlozeni.some((p) => p.pocet > 0) && <RozlozeniGraf rozlozeni={rozlozeni} />}

      <section className="card">
        <h2>V čem je třída silná</h2>
        <p className="muted small">Průměr třídy. Čárka je průměr všech hráčů. Počítá se jen z těch, kdo hru dohráli.</p>
        <Pruhy
          pasma={pasma}
          legendaJa="Průměr třídy"
          legendaPrumer="Průměr všech hráčů"
          radky={KOMPETENCE_KLICE.map((k) => ({ label: K[k]?.nazev ?? k, v: souhrn.kompetence[k], avg: prumer.kompetence[k] }))}
        />
      </section>

      <section className="grid g2">
        <div className="tipbox">
          <h3>Silná stránka třídy: {K[silna]?.nazev}</h3>
          <p style={{ margin: 0 }}>
            V průměru třídy vychází nejvýš. Žáci, kterým to jde, si ve výsledku přečtou: „{K[silna]?.silnaStranka}“
          </p>
        </div>
        <div className="tipbox">
          <h3>Prostor k rozvoji: {K[rozvoj]?.nazev}</h3>
          <p style={{ margin: 0 }}>
            Tady má třída nejvíc prostoru růst. Žáci dostávají tip: „{K[rozvoj]?.tip}“
          </p>
        </div>
      </section>

      <OdpadaniTridy odpadani={souhrn.odpadani} pocetHracu={souhrn.pocetHracu} />

      {/* Šedá výzva: co dál se třídou + kontakt na IT NeŠkolu (odkaz z /admin → Další kroky) */}
      <aside className="cta" id="co-dal">
        <h2>Co dál se třídou?</h2>
        <p>
          Žáky, které hra zaujala, můžete nasměrovat dál. Ukažte jim na třídnické hodině, co se učí na bootcampu IT NeŠkoly, a zeptejte se, co by je bavilo
          zkusit.
        </p>
        {bootcampOdkaz && (
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', margin: 0 }}>
            <a className="btn light" href={bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Podívat se na IT NeŠkolu
            </a>
            {demo && <span className="tag">SIMULACE</span>}
          </p>
        )}
        {(KONTAKT.email || KONTAKT.telefon) && (
          <p className="small" style={{ margin: '18px 0 0' }}>
            Máte problém nebo dotaz k výsledkům třídy? Napište nám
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
function RozlozeniGraf({ rozlozeni }: { rozlozeni: RozlozeniPasma }) {
  const celkem = rozlozeni.reduce((s, p) => s + p.pocet, 0)
  const zak = (n: number) => (n === 1 ? 'žák' : n >= 2 && n <= 4 ? 'žáci' : 'žáků')
  return (
    <section className="card">
      <h2>Jak jsou na tom žáci</h2>
      <p className="muted small">Kolik žáků třídy spadá do kterého pásma celkového skóre. Ukazujeme jen počty, žádná jména.</p>
      <div className="pasma-bar" role="img" aria-label={rozlozeni.map((p) => `${p.nazev}: ${p.pocet} ${zak(p.pocet)}`).join(', ')}>
        {rozlozeni
          .filter((p) => p.pocet > 0)
          .map((p) => (
            <span key={p.nazev} style={{ flex: p.pocet, background: BARVY_PASEM[p.barva] }} />
          ))}
      </div>
      <ul className="pasma-legenda">
        {rozlozeni.map((p) => (
          <li key={p.nazev}>
            <i style={{ background: BARVY_PASEM[p.barva] }} />
            <span>
              <strong>{p.nazev}:</strong> {p.pocet} {zak(p.pocet)}
            </span>
          </li>
        ))}
      </ul>
      <p className="muted small" style={{ margin: '10px 0 0' }}>Celkem {celkem} {zak(celkem)}, kteří hru dohráli.</p>
    </section>
  )
}

/** Doporučení pro učitele: nahoře na stránce, schovatelné. */
function Doporuceni({ silna, rozvoj, otevrene = false }: { silna?: { nazev: string; krok?: string }; rozvoj?: { nazev: string; krok?: string }; otevrene?: boolean }) {
  return (
    <details className="doporuceni" id="doporuceni" open={otevrene}>
      <summary>
        <span>Doporučení: jak s výsledky pracovat</span>
        <span className="small muted">rozbalit</span>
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
function OdpadaniTridy({ odpadani, pocetHracu }: { odpadani: Odpadani; pocetHracu: number }) {
  const nejvetsiPropad = odpadani.reduce(
    (nej, a, i) => {
      const pred = i === 0 ? pocetHracu : odpadani[i - 1].dokoncilo
      return pred - a.dokoncilo > nej.rozdil ? { akt: a.akt, rozdil: pred - a.dokoncilo } : nej
    },
    { akt: '', rozdil: 0 },
  )
  return (
    <section className="card">
      <h2>Kde žáci odpadají</h2>
      <p className="muted small">Kolik hráčů ze třídy dokončilo jednotlivé akty hry. Počítají se všichni, kdo začali.</p>
      <div className="stack" style={{ gap: 12 }}>
        {odpadani.map((a) => (
          <div key={a.akt}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <strong>{a.akt}</strong>
              <span className="muted">
                dokončilo {a.dokoncilo} z {pocetHracu}
              </span>
            </div>
            <div style={{ height: 10, borderRadius: 6, background: 'var(--soft)', marginTop: 6 }}>
              <div
                style={{ height: 10, borderRadius: 6, background: 'var(--g)', width: `${pocetHracu ? Math.round((a.dokoncilo / pocetHracu) * 100) : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      {nejvetsiPropad.rozdil > 0 && (
        <p className="small" style={{ marginTop: 16, marginBottom: 0 }}>
          Nejvíc žáků skončí v části <strong>{nejvetsiPropad.akt}</strong>. Tady může pomoct dát třídě na dohrání čas v hodině.
        </p>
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
            <div className="n">{souhrn.pocetDohralo}</div>
            <div className="l">dohrálo z {souhrn.pocetHracu}</div>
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
          <strong>Souhrn školy neukazujeme.</strong> Mimo třídy se souhrnem je ve škole jen pár hráčů. Z rozdílu mezi školou a třídami by šlo spočítat jejich výsledky.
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
      <div>
        <div className="bar" />
        <h1>Moje třídy</h1>
        <p className="lead">Souhrny výsledků náborové hry za vaše třídy. Jednotlivé žáky ani pořadí neukazujeme.</p>
      </div>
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
    </div>
  )
}
