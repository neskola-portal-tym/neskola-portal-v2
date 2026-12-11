import Link from 'next/link'
import { redirect } from 'next/navigation'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const user = await aktualniUzivatel()
  if (user) redirect(user.role === 'tym' ? '/tym' : '/ucitel')

  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <div>
        <div className="bar" />
        <h1>Výsledky náborové hry</h1>
        <p className="lead">Mapa silných stránek z hry IT NeŠkoly. Ukazujeme, co komu jde, ne kdo je nejlepší.</p>
      </div>
      <div className="grid g2">
        <div className="tipbox">
          <h3>Jsem student</h3>
          <p style={{ margin: 0 }}>Svůj výsledek otevřeš osobním odkazem, který ti přišel e-mailem. Heslo nepotřebuješ.</p>
        </div>
        <div className="tipbox">
          <h3>Jsem učitel nebo z týmu</h3>
          <p>Přihlas se e-mailem a heslem.</p>
          <Link className="btn" href="/prihlaseni">
            Přihlásit se
          </Link>
        </div>
      </div>
      {DEMO_MODE && (
        <p className="note">
          <span className="tag">SIMULACE</span> Vyzkoušej si to: přihlas se jako tým a v části <strong>Zobrazit jako</strong> uvidíš pohled studenta i učitele.
        </p>
      )}
    </div>
  )
}
