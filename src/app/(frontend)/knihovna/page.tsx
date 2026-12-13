/**
 * /knihovna — nástřel knihovny komponent portálu (style guide).
 * Jen pro tým IT NeŠkoly (studenti a učitelé ji nepotřebují). Bez dat: ukazuje barvy, písmo, logo a stavební kostky, ze kterých jsou pohledy složené.
 * U každé části je napsáno, co je podle grafického manuálu IT NeŠkoly a co je naše vlastní (kreativní) rozhodnutí.
 */
import { redirect } from 'next/navigation'
import { VYCHOZI_PASMA } from '@/import/texty'
import { aktualniUzivatel } from '@/lib/server'
import { bublinaStyl } from '../components/bublina'
import { Akce } from '../components/Akce'
import { Kruh } from '../components/Kruh'
import { Pruhy } from '../components/Pruhy'
import { Psani } from '../components/Psani'
import { Znacka } from '../components/Znacka'

export const metadata = { title: 'Knihovna komponent | IT NeŠkola' }

const BARVY_MANUAL = [
  { hex: '#70B746', nazev: 'Zelená IT NeŠkoly', k: 'akcent, tlačítka, pruhy, závorky' },
  { hex: '#404040', nazev: 'Tmavě šedá', k: 'text, lišta DEMO, výzva k akci' },
  { hex: '#B7B7B7', nazev: 'Světle šedá', k: 'druhá závorka, vzor v patičce' },
  { hex: '#000000', nazev: 'Černá', k: 'jen výjimečně' },
]
const BARVY_NASE = [
  { hex: '#2f5f17', nazev: 'Výjimečná silná stránka', k: 'pásmo top' },
  { hex: '#70B746', nazev: 'Silná stránka', k: 'pásmo ok' },
  { hex: '#e0b43a', nazev: 'Dobrý základ', k: 'pásmo mid (naše, teplá)' },
  { hex: '#e8854a', nazev: 'Prostor k rozvoji', k: 'pásmo dev (naše, teplá)' },
  { hex: '#3f7a1f', nazev: 'Tmavší zelená', k: 'zelený text, aby byl čitelný' },
  { hex: '#f2f8ee', nazev: 'Jemná zelená plocha', k: 'pozadí doporučení, bublin' },
]

function Puvod({ manual }: { manual: boolean }) {
  return <span className={`pill ${manual ? 'ok' : 'mid'}`}>{manual ? 'podle manuálu' : 'naše rozhodnutí'}</span>
}

function Barvy({ barvy }: { barvy: typeof BARVY_MANUAL }) {
  return (
    <div className="vzorky">
      {barvy.map((b) => (
        <div key={b.hex + b.nazev} className="vzorek">
          <span className="vz-barva" style={{ background: b.hex }} />
          <strong>{b.nazev}</strong>
          <code>{b.hex}</code>
          <span className="small muted">{b.k}</span>
        </div>
      ))}
    </div>
  )
}

export const dynamic = 'force-dynamic'

export default async function KnihovnaPage() {
  const user = await aktualniUzivatel()
  if (!user) redirect('/prihlaseni')
  if (user.role !== 'tym') redirect('/ucitel')

  return (
    <div className="stack">
      <div>
        <Znacka text="ui_knihovna" />
        <h1><Psani text="Knihovna komponent" /></h1>
        <p className="lead">
          Nástřel společné knihovny: z těchhle kostek skládáme všechny pohledy portálu. Zelený štítek = podle grafického manuálu IT NeŠkoly, žlutý = naše
          vlastní rozhodnutí.
        </p>
      </div>

      <section className="card stack">
        <h2>
          Logo <Puvod manual />
        </h2>
        <p className="muted">Oficiální vektor z manuálu, nepřekreslený. Barvy v RGB podle manuálu (#70B746, #404040). Na tmavém pozadí negativ.</p>
        <div className="loga">
          <div className="logo-plocha">
            <img src="/logo-itneskola.svg" alt="Logo IT NeŠkola, pozitiv" />
          </div>
          <div className="logo-plocha tma">
            <img src="/logo-itneskola-negativ.svg" alt="Logo IT NeŠkola, negativ" />
          </div>
          <div className="logo-plocha">
            <img src="/symbol-itneskola.svg" alt="Samostatný symbol IT" style={{ height: 64 }} />
          </div>
        </div>
        <ul className="small">
          <li>Kolem loga nech volné místo aspoň na výšku znaku „IT“ (ochranná zóna).</li>
          <li>Neměnit barvy, nedeformovat, neotáčet, bez stínů a efektů, nedávat do rámečků.</li>
          <li>Samostatný symbol jen tam, kde je málo místa: favicon, ikona aplikace.</li>
        </ul>
      </section>

      <section className="card stack">
        <h2>Barvy</h2>
        <h3>
          Barvy značky <Puvod manual />
        </h3>
        <Barvy barvy={BARVY_MANUAL} />
        <h3>
          Barvy výsledků a doplňky <Puvod manual={false} />
        </h3>
        <p className="small muted">Manuál nemá barvy pro hodnocení. Pásma potřebují odlišit, a tak k zelené přidáváme teplou žlutou a oranžovou.</p>
        <Barvy barvy={BARVY_NASE} />
      </section>

      <section className="card stack">
        <h2>
          Čitelnost <Puvod manual={false} />
        </h2>
        <p className="muted">
          Kontrast textu a pozadí jsme změřili ve světlém i tmavém režimu. Text má aspoň 4,5 : 1, jak chce pravidlo přístupnosti WCAG AA (běžná
          hranice čitelnosti).
        </p>
        <ul className="small">
          <li>Zelený text je o odstín tmavší než zelená značky, jinak by na bílé byl málo čitelný.</li>
          <li>Kruhy a pruhy: barva pomáhá, ale vždy je u ní i číslo a slovo (pásmo). Barvoslepý člověk tak o nic nepřijde.</li>
          <li>Tmavý režim: světlé závorky, světlejší zelená a tmavý text na sytých bublinách.</li>
        </ul>
      </section>

      <section className="card stack">
        <h2>Písmo</h2>
        <div className="grid g2">
          <div>
            <p className="ukazka-h">Roboto Condensed Bold</p>
            <p className="small muted">
              Nadpisy, čísla, tlačítka. <Puvod manual />
            </p>
          </div>
          <div>
            <p className="ukazka-t">IBM Plex Sans pro delší text</p>
            <p className="small muted">
              Běžný text. Úzké písmo se v odstavcích čte hůř, proto tady pro text volíme široké. <Puvod manual={false} />
            </p>
          </div>
        </div>
      </section>

      <section className="card stack">
        <h2>Závorka značky</h2>
        <p className="muted">
          Motiv dvou závorek z loga používáme jako ozdobu: nad nadpisy, v rozích výzvy k akci, na dlaždicích čísel a jako vzor v patičce. <Puvod manual />{' '}
          (doprovodná grafika)
        </p>
        <div className="bar" />
      </section>

      <section className="card stack">
        <h2>Tlačítka a štítky</h2>
        <div className="links">
          <a className="btn" href="#tlacitka">
            Hlavní tlačítko
          </a>
          <a className="btn ghost" href="#tlacitka">
            Vedlejší tlačítko
          </a>
          <a className="lnk" href="#tlacitka">
            Odkaz jako dlaždice
          </a>
        </div>
        <div className="links" id="tlacitka">
          {VYCHOZI_PASMA.map((p) => (
            <span key={p.barva} className={`pill ${p.barva}`}>
              {p.nazev}
            </span>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>Čísla</h2>
        <div className="grid g4">
          <div className="card kpi">
            <div className="n">42</div>
            <div className="l">dlaždice s číslem</div>
          </div>
          <div className="card kpi">
            <Kruh hodnota={88} />
            <div className="l">kruh: výjimečné</div>
          </div>
          <div className="card kpi">
            <Kruh hodnota={66} velikost="m" />
            <div className="l">kruh střední: silné</div>
          </div>
          <div className="card kpi">
            <Kruh hodnota={42} velikost="s" />
            <div className="l">kruh malý: k rozvoji</div>
          </div>
        </div>
        <p className="small muted">
          Kruh se vyplní podle procent a obarví podle pásma. <Puvod manual={false} />
        </p>
      </section>

      <section className="card stack">
        <h2>Bubliny dovedností</h2>
        <p className="small muted">
          Pohled studenta: čím větší bublina, tím víc mu to jde. Barva se plynule sytí od šedé (málo) k tmavě zelené (hodně). Od 65 % (pásmo Silná
          stránka) je zelená sytá a text bílý, aby byl text vždy čitelný. <Puvod manual={false} />
        </p>
        <div className="bubbles">
          {[
            ['Logika', 84],
            ['Řešení problémů', 70],
            ['Zodpovědnost', 61],
            ['Učení za běhu', 42],
            ['Analýza', 20],
          ].map(([n, v], i) => {
            const b = bublinaStyl(Number(v))
            return (
              <div key={String(n)} className={b.className} style={{ ...b.vars, ['--s' as string]: `${86 + Number(v) * 0.8}px`, animationDelay: `${i * 0.08}s` }}>
                <span>
                  <b>{v} %</b>
                  {n}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card stack">
        <h2>Pruhy se srovnáním</h2>
        <Pruhy
          pasma={VYCHOZI_PASMA}
          legendaJa="Výsledek"
          legendaPrumer="Průměr všech"
          radky={[
            { label: 'Logické myšlení', v: 72, avg: 63 },
            { label: 'Analytické myšlení', v: 48, avg: 59 },
          ]}
        />
      </section>

      <section className="stack">
        <h2>Bloky</h2>
        <details className="doporuceni">
          <summary>
            <span>Doporučení: schovatelný blok</span>
            <span className="small muted">rozbalit</span>
          </summary>
          <div className="doporuceni-obsah">
            <p>Obsah se ukáže po kliknutí. Používáme ho pro tipy učitelům, aby nepřekážely.</p>
          </div>
        </details>
        <p className="note">
          <strong>Poznámka.</strong> Žlutá plocha pro upozornění, třeba „Málo dat“.
        </p>
        <Akce
          kroky={[
            { stitek: 'Stav na tom, co ti jde', text: 'Ukázkový krok, který si student odškrtne.' },
            { stitek: 'Posuň se dál', text: 'Druhý krok z oblasti, kde má prostor k rozvoji.' },
          ]}
          klic="knihovna-ukazka"
          odkazDal="#vyzva"
        />
        <section className="cta" id="vyzva">
          <h2>Výzva k akci</h2>
          <p>Tmavě šedá plocha se závorkami značky. Uvnitř jedno hlavní tlačítko.</p>
          <a className="btn light big" href="#vyzva">
            Chci na bootcamp
          </a>
        </section>
      </section>
    </div>
  )
}
