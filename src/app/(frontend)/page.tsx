import Link from 'next/link'
import { redirect } from 'next/navigation'
import { KONTAKT } from '@/lib/kontakt'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'
import { bublinaStyl } from './components/bublina'

export const dynamic = 'force-dynamic'

// Ukázkové bubliny do úvodu (jen výzdoba, žádná skutečná data)
const UKAZKA = [
  { nazev: 'Řešení problémů', procenta: 86, velikost: 150 },
  { nazev: 'Logické myšlení', procenta: 72, velikost: 118 },
  { nazev: 'Učení', procenta: 64, velikost: 100 },
  { nazev: 'Zodpovědnost', procenta: 48, velikost: 92 },
]

export default async function HomePage() {
  const user = await aktualniUzivatel()
  if (user) redirect(user.role === 'tym' ? '/tym' : '/ucitel')

  return (
    <div className="stack domov">
      {/* ===== A) HERO: nadpis a ukázkové bubliny ===== */}
      <section className="domov-hero">
        <div>
          <div className="bar" />
          <h1>Výsledky náborové hry</h1>
          <p className="lead">Mapa tvých silných stránek z hry IT NeŠkoly. Ukazujeme, co komu jde, ne kdo je nejlepší.</p>
          <p className="small muted" style={{ margin: 0 }}>
            Žádný žebříček a žádná známka. Jen přehled toho, v čem jsi dobrý/á.
          </p>
        </div>
        <div className="domov-bubliny" aria-hidden="true">
          {UKAZKA.map((b, i) => {
            const s = bublinaStyl(b.procenta)
            return (
              <div key={b.nazev} className={s.className} style={{ ...s.vars, ['--s' as string]: `${b.velikost}px`, animationDelay: `${i * 0.1}s` }}>
                <span>
                  <b>{b.procenta} %</b>
                  {b.nazev}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== B) KDO JSI: student / učitel a tým ===== */}
      <section className="grid g2">
        <div className="tipbox rohy">
          <h3>Jsem student</h3>
          <p style={{ margin: 0 }}>Svůj výsledek otevřeš osobním odkazem, který ti přišel e-mailem. Heslo nepotřebuješ.</p>
        </div>
        <div className="tipbox rohy">
          <h3>Jsem učitel nebo z týmu</h3>
          <p>Přihlas se e-mailem a heslem.</p>
          <Link className="btn" href="/prihlaseni">
            Přihlásit se
          </Link>
        </div>
      </section>

      {/* ===== C) JAK TO FUNGUJE: 3 kroky ===== */}
      <section>
        <h2>Jak to funguje</h2>
        <ol className="domov-kroky">
          <li>
            <span className="cislo">1</span>
            <div>
              <strong>Zahraješ hru</strong>
              <p className="small muted">Projdeš úkoly náborové hry IT NeŠkoly.</p>
            </div>
          </li>
          <li>
            <span className="cislo">2</span>
            <div>
              <strong>Dostaneš e-mail s odkazem</strong>
              <p className="small muted">Odkaz je jen tvůj, nikomu ho nepřeposílej.</p>
            </div>
          </li>
          <li>
            <span className="cislo">3</span>
            <div>
              <strong>Otevřeš mapu silných stránek</strong>
              <p className="small muted">Uvidíš, co ti jde, a tipy, jak jít dál.</p>
            </div>
          </li>
        </ol>
      </section>

      {/* ===== D) SIMULACE: nápověda pro porotu ===== */}
      {DEMO_MODE && (
        <p className="note">
          <span className="tag">SIMULACE</span> Vyzkoušej si to: přihlas se jako tým a v části <strong>Hráči</strong> klikni u hráče na <strong>Zobrazit</strong>. Uvidíš pohled studenta,
          a pod <strong>Zobrazit jako učitel</strong> i pohled učitele.
        </p>
      )}

      {/* ===== E) KONTAKT: kdyby byly potíže ===== */}
      <section className="card domov-kontakt" id="kontakt">
        <h2>Potřebuješ pomoct?</h2>
        <p>
          Ztratil/a jsi odkaz, nefunguje ti, nebo máš dotaz k výsledku? Napiš týmu IT NeŠkoly. Vydáme ti nový odkaz a vysvětlíme, co čísla znamenají.
        </p>
        {(KONTAKT.email || KONTAKT.telefon || KONTAKT.web) && (
          <ul className="domov-kontakty">
            {KONTAKT.email && (
              <li>
                E-mail: <a href={`mailto:${KONTAKT.email}`}>{KONTAKT.email}</a>
              </li>
            )}
            {KONTAKT.telefon && (
              <li>
                Telefon: <a href={`tel:${KONTAKT.telefon.replace(/\s/g, '')}`}>{KONTAKT.telefon}</a>
              </li>
            )}
            {KONTAKT.web && (
              <li>
                Web:{' '}
                <a href={KONTAKT.web} target="_blank" rel="noopener noreferrer">
                  {KONTAKT.web.replace(/^https?:\/\//, '')}
                </a>
              </li>
            )}
          </ul>
        )}
      </section>
    </div>
  )
}
