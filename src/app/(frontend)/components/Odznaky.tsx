import type { Odznak } from '@/lib/odznaky'

/** Karta „Tvoje odznaky“: ukazuje jen získané odznaky a k čemu jsou. Žádné pořadí. */
export function Odznaky({ odznaky, hranice, bootcampOdkaz }: { odznaky: Odznak[]; hranice: number; bootcampOdkaz?: string | null }) {
  if (odznaky.length === 0) return null
  return (
    <section className="card tonovana" id="odznaky" aria-labelledby="odznaky-nadpis">
      <h2 id="odznaky-nadpis">Tvoje odznaky</h2>
      <p className="muted small">Odznak dostaneš za vlastní výsledek, ne za srovnání s ostatními. Za oblast ho získáš od {hranice} %.</p>
      <ul className="odznaky">
        {odznaky.map((o) => (
          <li key={o.klic}>
            <span className="odznak-ikona" aria-hidden="true">
              <img src="/symbol-itneskola.svg" alt="" width={26} height={26} />
            </span>
            <span>
              <strong>{o.nazev}</strong>
              <span className="small muted" style={{ display: 'block' }}>{o.popis}</span>
            </span>
          </li>
        ))}
      </ul>
      {bootcampOdkaz && (
        <div className="tipbox" style={{ marginTop: 20 }}>
          <h3>K čemu ti jsou</h3>
          <p>
            Ukazují, <strong className="vez">v čem jsi dobrý/á</strong>. Zmiň je při přihlášce na bootcamp IT NeŠkoly, ať hned vidí, co ti jde.
          </p>
          <p style={{ margin: 0 }}>
            <a className="btn" href={bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Přihlásit se na bootcamp
            </a>
          </p>
        </div>
      )}
    </section>
  )
}
