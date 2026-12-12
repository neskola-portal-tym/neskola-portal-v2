'use client'

/**
 * Karta „Hráči“ na /tym: filtr (přezdívka, škola/třída, stav) a u každého hráče
 * tlačítka „Zobrazit jako“ (jen v demo režimu) a „Nový odkaz“.
 * Do prohlížeče jde jen id, přezdívka, skupina a stav. Žádné tokeny.
 */
import { useMemo, useState } from 'react'

export type HracRadek = { id: number | string; prezdivka: string; skupina: string; dokonceno: boolean }

export function HledatHrace({ hraci, demo }: { hraci: HracRadek[]; demo: boolean }) {
  const [dotaz, setDotaz] = useState('')
  const [skupina, setSkupina] = useState('')
  const [stav, setStav] = useState('')

  const skupiny = useMemo(() => [...new Set(hraci.map((h) => h.skupina))].sort((a, b) => a.localeCompare(b, 'cs')), [hraci])

  const nalezeni = useMemo(() => {
    const d = dotaz.trim().toLowerCase()
    return hraci.filter(
      (h) =>
        (!d || h.prezdivka.toLowerCase().includes(d)) &&
        (!skupina || h.skupina === skupina) &&
        (!stav || (stav === 'dohrali') === h.dokonceno),
    )
  }, [hraci, dotaz, skupina, stav])

  const filtrovano = dotaz.trim() !== '' || skupina !== '' || stav !== ''
  const MAX = 8
  const zobrazene = nalezeni.slice(0, MAX)

  return (
    <section className="card" id="hraci">
      <h2>Najít hráče</h2>
      <div className="grid g3">
        <div>
          <label htmlFor="hledat">Přezdívka</label>
          <input id="hledat" type="search" value={dotaz} onChange={(e) => setDotaz(e.target.value)} placeholder="začni psát…" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="f-skupina">Škola a třída</label>
          <select id="f-skupina" value={skupina} onChange={(e) => setSkupina(e.target.value)}>
            <option value="">Všechny</option>
            {skupiny.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-stav">Stav</label>
          <select id="f-stav" value={stav} onChange={(e) => setStav(e.target.value)}>
            <option value="">Všichni</option>
            <option value="dohrali">Hru dohráli</option>
            <option value="nedohrali">Hru nedohráli</option>
          </select>
        </div>
      </div>

      {!filtrovano ? (
        <p className="small muted" style={{ margin: '0 0 4px' }}>
          Začni psát přezdívku, nebo vyber školu a třídu či stav. Hráči se ukážou až potom.
        </p>
      ) : (
        <>
          <p className="small muted" style={{ margin: '0 0 8px' }} aria-live="polite">
            Nalezeno {nalezeni.length} z {hraci.length} hráčů.{' '}
            <button
              type="button"
              className="small"
              style={{ background: 'none', border: 0, padding: 0, color: 'var(--gink)', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
              onClick={() => {
                setDotaz('')
                setSkupina('')
                setStav('')
              }}
            >
              Zrušit filtr
            </button>
          </p>
          {nalezeni.length === 0 ? (
            <p className="note">Nikdo takový se nenašel.</p>
          ) : (
            <ul className="skupiny" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {zobrazene.map((h) => (
                <li key={h.id} className="skupina">
                  <div>
                    <strong>{h.prezdivka}</strong>
                    <div className="small muted">
                      {h.skupina}
                      {h.dokonceno ? '' : ' · nedohráno'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {demo && (
                      <a className="btn ghost" href={`/tym/jako-student?hrac=${h.id}`}>
                        Zobrazit hráče
                      </a>
                    )}
                    <form action="/tym/novy-odkaz" method="post" style={{ margin: 0 }}>
                      <input type="hidden" name="hrac" value={String(h.id)} />
                      <button className="btn ghost" type="submit" style={{ margin: 0 }}>
                        Nový odkaz
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {nalezeni.length > MAX && (
            <p className="small muted" style={{ margin: '10px 0 0' }}>
              Ukazuji prvních {MAX}. Dalších {nalezeni.length - MAX} najdeš zpřesněním hledání.
            </p>
          )}
        </>
      )}
      {demo && filtrovano && <p className="small muted" style={{ margin: '10px 0 0' }}>„Zobrazit jako“ otevře stránku studenta se štítkem SIMULACE.</p>}
    </section>
  )
}
