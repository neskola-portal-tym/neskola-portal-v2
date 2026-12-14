import { redirect } from 'next/navigation'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'
import { Znacka } from '../components/Znacka'
import { Formular } from './Formular'

export const dynamic = 'force-dynamic'

const DEMO_UCTY = [
  { email: 'tym@demo.test', popis: 'Tým IT NeŠkoly' },
  { email: 'ucitel.javorova@demo.test', popis: 'Učitel, SŠ Javorová' },
  { email: 'ucitel.ulesa@demo.test', popis: 'Učitel, Gymnázium U Lesa' },
]

export default async function PrihlaseniPage() {
  const user = await aktualniUzivatel()
  if (user) redirect(user.role === 'tym' ? '/tym' : '/ucitel')

  return (
    <div className="login-stranka">
      <div className="card login">
        <Znacka text="prihlaseni" />
        <h1>Přihlášení pro učitele a tým</h1>
        <Formular demoUcty={DEMO_MODE ? DEMO_UCTY : []} />
      </div>
      <aside className="login-boky">
        <div className="card login-info">
          <h2>Jste student?</h2>
          <p>Nepřihlašujete se. Svůj výsledek otevřete osobním odkazem z e-mailu.</p>
        </div>
        <div className="card login-info">
          <h2>Něco se nepovedlo?</h2>
          <p>
            Nemůžete se přihlásit nebo nefunguje odkaz? <a href="#kontakt">Napište nám</a>, vyřešíme to.
          </p>
        </div>
      </aside>
    </div>
  )
}
