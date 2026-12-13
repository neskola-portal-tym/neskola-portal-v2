import Link from 'next/link'
import React from 'react'
import { KONTAKT } from '@/lib/kontakt'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { Odhlasit } from './components/Odhlasit'
import { Odhalit } from './components/Odhalit'
import { ZobrazitJako } from './components/ZobrazitJako'
import './styles.css'

export const metadata = {
  title: 'Výsledky náborové hry | IT NeŠkola',
  description: 'Portál výsledků náborové hry IT NeŠkoly',
  robots: { index: false, follow: false },
  icons: { icon: '/symbol-itneskola.svg' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await aktualniUzivatel()
  const domov = user?.role === 'tym' ? '/tym' : user?.role === 'ucitel' ? '/ucitel' : '/'

  // Učitelé pro nabídku „Zobrazit jako“ (jen tým v demo režimu)
  let ucitele: Array<{ id: number | string; email: string; skola?: string }> = []
  if (DEMO_MODE && user?.role === 'tym') {
    const payload = await ziskejPayload()
    const r = await payload.find({ collection: 'uzivatele', where: { role: { equals: 'ucitel' } }, depth: 1, pagination: false, user, overrideAccess: false })
    ucitele = r.docs.map((u) => ({ id: u.id, email: u.email, skola: typeof u.skola === 'object' && u.skola ? u.skola.nazev : undefined }))
  }

  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&family=Roboto+Condensed:wght@400;700&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-odhal')" }} />
      </head>
      {/* suppressHydrationWarning: rozšíření prohlížeče (např. ColorZilla) přidávají do <body> atributy */}
      <body suppressHydrationWarning>
        {DEMO_MODE && (
          <div className="sim" role="note">
            <div className="wrap">
              <span className="tag">SIMULACE</span>
              <span>Ukázková verze. Všechna data jsou vymyšlená.</span>
            </div>
          </div>
        )}
        <header className="top">
          <div className="wrap">
            <Link href={domov} className="logo" aria-label="IT NeŠkola, domů">
              {/* Oficiální logo z grafického manuálu (vektor, barvy RGB podle manuálu), nepřekreslené. */}
              <picture>
                <source srcSet="/logo-itneskola-negativ.svg" media="(prefers-color-scheme: dark)" />
                <img src="/logo-itneskola.svg" alt="IT NeŠkola" width={142} height={38} />
              </picture>
            </Link>
            <nav className="nav" aria-label="Hlavní">
              {user ? (
                <>
                  <Link href={domov}>{user.role === 'tym' ? 'Přehled náboru' : 'Moje třídy'}</Link>
                  {user.role === 'ucitel' && <Link href="/ucitel#doporuceni">Doporučení</Link>}
                  {user.role === 'tym' && (
                    <>
                      <Link href="/tym#hraci">Hráči</Link>
                      <Link href="/tym#tridy">Třídy</Link>
                      <Link href="/tym#kompetence">Kompetence</Link>
                      <Link href="/knihovna">Knihovna</Link>
                      {DEMO_MODE && <ZobrazitJako ucitele={ucitele} />}
                    </>
                  )}
                  <a href="#kontakt">Nevíte si rady?</a>
                  <Odhlasit />
                </>
              ) : (
                <>
                  <a href="#kontakt">Nevíte si rady?</a>
                  <Link href="/prihlaseni" className="btn nav-btn">
                    Přihlásit se
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>
          <div className="wrap">{children}</div>
        </main>
        <footer>
          {/* Šedý blok s kontaktem: kdyby byly potíže s odkazem nebo výsledkem */}
          <div className="paticka" id="kontakt">
            <div className="wrap paticka-grid">
              <div className="paticka-hlavni">
                <p className="paticka-stitek">&gt; pomoc</p>
                <h2>Potřebujete pomoct?</h2>
                <p>Ztratil se odkaz, nefunguje, nebo máte dotaz k výsledku? Napište týmu IT NeŠkoly. Vydáme nový odkaz a vysvětlíme, co čísla znamenají.</p>
                {KONTAKT.email && (
                  <p className="paticka-akce">
                    <a className="btn" href={`mailto:${KONTAKT.email}`}>
                      Napsat týmu IT NeŠkoly
                    </a>
                  </p>
                )}
              </div>
              {(KONTAKT.email || KONTAKT.telefon || KONTAKT.web) && (
                <ul className="paticka-kontakty">
                  {KONTAKT.email && (
                    <li>
                      <span>E-mail</span>
                      <a href={`mailto:${KONTAKT.email}`}>{KONTAKT.email}</a>
                    </li>
                  )}
                  {KONTAKT.telefon && (
                    <li>
                      <span>Telefon</span>
                      <a href={`tel:${KONTAKT.telefon.replace(/\s/g, '')}`}>{KONTAKT.telefon}</a>
                    </li>
                  )}
                  {KONTAKT.web && (
                    <li>
                      <span>Web</span>
                      <a href={KONTAKT.web} target="_blank" rel="noopener noreferrer">
                        {KONTAKT.web.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
            <div className="wrap paticka-dole">
              <span>Výsledky slouží jako mapa silných stránek, ne jako hodnocení. Žádný žebříček.</span>
              {user?.role === 'tym' && <Link href="/knihovna">Knihovna komponent</Link>}
            </div>
          </div>
        </footer>
              <Odhalit />
      </body>
    </html>
  )
}
