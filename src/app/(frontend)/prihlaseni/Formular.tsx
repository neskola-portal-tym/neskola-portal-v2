'use client'

import { useState } from 'react'

export function Formular({ demoUcty }: { demoUcty: Array<{ email: string; popis: string }> }) {
  const [email, setEmail] = useState('')
  const [heslo, setHeslo] = useState('')
  const [chyba, setChyba] = useState('')
  const [odesila, setOdesila] = useState(false)

  async function odeslat(e: React.FormEvent) {
    e.preventDefault()
    setChyba('')
    setOdesila(true)
    let r: Response
    try {
      r = await fetch('/api/uzivatele/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: heslo }),
      })
    } catch {
      setOdesila(false)
      return setChyba('Nepodařilo se spojit se serverem. Obnovte stránku (F5) a zkuste to znovu.')
    }
    setOdesila(false)
    if (r.status === 401) return setChyba('E-mail nebo heslo nesedí.')
    if (!r.ok) return setChyba(`Přihlášení se nepovedlo (chyba serveru ${r.status}). Zkuste to za chvíli znovu.`)
    const { user } = await r.json()
    window.location.href = user?.role === 'tym' ? '/tym' : '/ucitel'
  }

  return (
    <form onSubmit={odeslat}>
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="heslo">Heslo</label>
      <input id="heslo" type="password" autoComplete="current-password" required value={heslo} onChange={(e) => setHeslo(e.target.value)} />
      {chyba && (
        <p className="err" role="alert">
          {chyba}
        </p>
      )}
      <button className="btn" type="submit" disabled={odesila} style={{ width: '100%' }}>
        {odesila ? 'Přihlašuji…' : 'Přihlásit se'}
      </button>
      {demoUcty.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <p className="small muted" style={{ marginBottom: 4 }}>
            Demo účty (heslo dostane porota při odevzdání):
          </p>
          <div className="demo">
            {demoUcty.map((u) => (
              <button type="button" key={u.email} onClick={() => setEmail(u.email)}>
                <strong>{u.popis}</strong>
                <br />
                <span className="small muted">{u.email}</span>
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: '6px 0 0' }}>Klikněte na účet a e-mail se doplní sám.</p>
        </div>
      )}
      <p className="small muted prihlaseni-pomoc">
        Něco nefunguje nebo nevíte heslo? <a href="#kontakt">Napište nám</a>, pomůžeme.
      </p>
    </form>
  )
}
