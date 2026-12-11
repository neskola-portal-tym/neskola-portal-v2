'use client'

/**
 * „Vyzkoušej tenhle týden“: 3 konkrétní kroky, které si student odškrtává.
 * Odškrtnutí se pamatuje jen v tomto prohlížeči (localStorage), nikam se neposílá.
 */
import { useEffect, useState } from 'react'

export type Krok = { text: string; stitek: string }

export function Akce({ kroky, klic, odkazDal }: { kroky: Krok[]; klic: string; odkazDal: string }) {
  const [hotovo, setHotovo] = useState<boolean[]>(() => kroky.map(() => false))

  useEffect(() => {
    try {
      const ulozene = JSON.parse(localStorage.getItem(klic) ?? '[]')
      if (Array.isArray(ulozene)) setHotovo(kroky.map((_, i) => ulozene[i] === true))
    } catch {
      /* bez localStorage to funguje taky, jen si nic nepamatuje */
    }
  }, [klic, kroky])

  function prepni(i: number) {
    const nove = hotovo.map((v, j) => (j === i ? !v : v))
    setHotovo(nove)
    try {
      localStorage.setItem(klic, JSON.stringify(nove))
    } catch {
      /* ignorovat */
    }
  }

  const pocet = hotovo.filter(Boolean).length

  return (
    <section className="akce" aria-labelledby="akce-nadpis">
      <p className="akce-stitek">Tvůj plán na tenhle týden</p>
      <h2 id="akce-nadpis">Vyzkoušej 3 věci</h2>
      <p className="muted small">Vyber si aspoň jeden krok a zkus ho ještě tenhle týden. Odškrtnutí si pamatuje jen tvůj prohlížeč.</p>
      <ul className="akce-seznam">
        {kroky.map((k, i) => (
          <li key={i}>
            <label className={hotovo[i] ? 'hotovo' : ''}>
              <input type="checkbox" checked={hotovo[i]} onChange={() => prepni(i)} />
              <span>
                <small>{k.stitek}</small>
                {k.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="akce-pata">
        <span className="small muted">
          {pocet === kroky.length ? 'Všechno hotové. Paráda!' : `Hotovo ${pocet} z ${kroky.length}`}
        </span>
        <a className="btn" href={odkazDal}>
          Co dál? Ukaž mi další krok
        </a>
      </div>
    </section>
  )
}
