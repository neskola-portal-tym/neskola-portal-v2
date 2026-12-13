import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'
import { Radar } from './components/Radar'
import { Psani } from './components/Psani'
import { Znacka } from './components/Znacka'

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
      {/* ===== A) HERO: nadpis a hlavně vstup (učitel/tým, student) ===== */}
      <section className="domov-hero">
        <div>
          <Znacka text="vysledky_hry" />
          <h1><Psani text="Výsledky náborové hry" /></h1>
          <p className="lead">
            Mapa <strong className="vez">silných stránek</strong> z náborové hry IT NeŠkoly. Ukazujeme, <strong className="vez">co komu jde</strong>, ne kdo je
            nejlepší. <strong className="vez">Žádný žebříček</strong> a žádná známka.
          </p>
        </div>
        <div className="vstup" aria-label="Kam chcete jít">
          <div className="vstup-karta">
            <p className="vstup-kdo">Učitel nebo tým IT NeŠkoly</p>
            <h2>Přihlaste se k výsledkům</h2>
            <p>E-mailem a heslem. Uvidíte souhrny svých tříd, tým celý nábor.</p>
            <Link className="btn vstup-btn" href="/prihlaseni">
              Přihlásit se →
            </Link>
          </div>
          <div className="vstup-karta student">
            <p className="vstup-kdo">Student</p>
            <h2>Výsledek máš v e-mailu</h2>
            <p>Otevři osobní odkaz z e-mailu. Heslo nepotřebuješ a přihlašovat se nemusíš.</p>
          </div>
        </div>
      </section>

      {/* ===== B) CO PORTÁL UKAZUJE: ukázková pavučina ===== */}
      <section className="card domov-ukazka">
        <div>
          <h2>Co portál ukazuje</h2>
          <p>Každý student uvidí svou mapu silných stránek: v čem je dobrý a jak si vede proti průměru všech hráčů. Učitel vidí totéž za celou třídu, bez jmen.</p>
          <p className="small muted" style={{ margin: 0 }}>Zelená plocha = výsledek, čárkovaná čára = průměr všech hráčů. Ukázka, nejsou to skutečná data.</p>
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
        </div>
      </section>

      {/* ===== C) JAK TO FUNGUJE: 3 kroky ===== */}
      <section>
        <h2>Jak to funguje</h2>
        <ol className="domov-kroky">
          <li>
            <span className="cislo">1</span>
            <div>
              <strong>Žák zahraje hru</strong>
              <p className="small muted">Projde úkoly náborové hry IT NeŠkoly.</p>
            </div>
          </li>
          <li>
            <span className="cislo">2</span>
            <div>
              <strong>Dostane e-mail s odkazem</strong>
              <p className="small muted">Odkaz je jen jeho a nikdo jiný ho nevidí.</p>
            </div>
          </li>
          <li>
            <span className="cislo">3</span>
            <div>
              <strong>Otevře mapu silných stránek</strong>
              <p className="small muted">Uvidí, co mu jde, a dostane tipy, jak jít dál.</p>
            </div>
          </li>
        </ol>
      </section>

      {/* ===== D) Ukázková verze: nápověda pro porotu ===== */}
      {DEMO_MODE && (
        <p className="note">
          Vyzkoušejte si to: přihlaste se jako tým a v části <strong>Hráči</strong> klikněte u hráče na <strong>Zobrazit</strong>. Uvidíte pohled studenta,
          a v horní nabídce <strong>Zobrazit jako</strong> i pohled učitele.
        </p>
      )}
    </div>
  )
}
