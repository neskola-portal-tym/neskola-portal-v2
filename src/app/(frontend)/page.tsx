import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'
import { Radar } from './components/Radar'

export const dynamic = 'force-dynamic'

// Ukázková pavučina do úvodu (jen výzdoba, žádná skutečná data)
const UKAZKA_POPISKY: Record<KompetenceKlic, string> = {
  logicke: 'Logické myšlení',
  reseni: 'Řešení problémů',
  zodpovednost: 'Zodpovědnost',
  uceni: 'Učení',
  analyticke: 'Analytické myšlení',
}
const UKAZKA_JA: Record<KompetenceKlic, number> = { logicke: 72, reseni: 86, zodpovednost: 48, uceni: 64, analyticke: 78 }
const UKAZKA_PRUMER: Record<KompetenceKlic, number> = { logicke: 60, reseni: 62, zodpovednost: 58, uceni: 55, analyticke: 61 }

export default async function HomePage() {
  const user = await aktualniUzivatel()
  if (user) redirect(user.role === 'tym' ? '/tym' : '/ucitel')

  return (
    <div className="stack domov">
      {/* ===== A) HERO: nadpis, tlačítko přihlášení, ukázková pavučina ===== */}
      <section className="domov-hero">
        <div>
          <div className="bar" />
          <h1>Výsledky náborové hry</h1>
          <p className="lead">Mapa tvých silných stránek z hry IT NeŠkoly. Ukazujeme, co komu jde, ne kdo je nejlepší.</p>
          <p className="small muted" style={{ margin: 0 }}>
            Žádný žebříček a žádná známka. Jen přehled toho, v čem jsi dobrý/á.
          </p>
          <p className="small muted" style={{ margin: '8px 0 0' }}>
            Pro učitele a tým IT NeŠkoly. Studenti otevřou odkaz z e-mailu.
          </p>
          <p style={{ margin: '20px 0 0' }}>
            <Link className="btn big" href="/prihlaseni">
              Přihlásit se
            </Link>
          </p>
          
        </div>
        <div className="domov-radar">
          <Radar
            popis="Ukázka mapy silných stránek"
            popisky={UKAZKA_POPISKY}
            rady={[
              { trida: 'prumer', hodnoty: UKAZKA_PRUMER },
              { trida: 'ja', hodnoty: UKAZKA_JA },
            ]}
          />
          <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>
            Ukázka mapy silných stránek, nejsou to skutečná data.
          </p>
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
    </div>
  )
}
