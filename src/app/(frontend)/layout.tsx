import Link from 'next/link'
import React from 'react'
import { aktualniUzivatel, DEMO_MODE } from '@/lib/server'
import { Odhlasit } from './components/Odhlasit'
import './styles.css'

export const metadata = {
  title: 'Výsledky náborové hry | IT NeŠkola',
  description: 'Portál výsledků náborové hry IT NeŠkoly',
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await aktualniUzivatel()
  const domov = user?.role === 'tym' ? '/tym' : user?.role === 'ucitel' ? '/ucitel' : '/'

  return (
    <html lang="cs">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Roboto+Condensed:wght@700&display=swap"
        />
      </head>
      {/* suppressHydrationWarning: rozšíření prohlížeče (např. ColorZilla) přidávají do <body> atributy */}
      <body suppressHydrationWarning>
        {DEMO_MODE && (
          <div className="sim" role="note">
            <div className="wrap">
              <span className="tag">DEMO</span>
              <span>Ukázková verze. Všechna data jsou vymyšlená.</span>
            </div>
          </div>
        )}
        <header className="top">
          <div className="wrap">
            <Link href={domov} className="logo" aria-label="IT NeŠkola, domů">
              <b aria-hidden="true">IT</b> NeŠkola
            </Link>
            <nav className="nav" aria-label="Hlavní">
              {user ? (
                <>
                  <Link href={domov}>{user.role === 'tym' ? 'Přehled náboru' : 'Moje třídy'}</Link>
                  <Odhlasit />
                </>
              ) : (
                <Link href="/prihlaseni">Přihlášení</Link>
              )}
            </nav>
          </div>
        </header>
        <main>
          <div className="wrap">{children}</div>
        </main>
        <footer>
          <div className="wrap">Výsledky slouží jako mapa silných stránek, ne jako hodnocení. Žádný žebříček.</div>
        </footer>
      </body>
    </html>
  )
}
