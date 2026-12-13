import type { Odznak } from '@/lib/odznaky'

/** Karta „Tvoje odznaky“: ukazuje jen získané odznaky a jak se dají získat. Žádné pořadí. */
export function Odznaky({ odznaky, hranice }: { odznaky: Odznak[]; hranice: number }) {
  if (odznaky.length === 0) return null
  return (
    <section className="card" id="odznaky" aria-labelledby="odznaky-nadpis">
      <h2 id="odznaky-nadpis">Tvoje odznaky</h2>
      <p className="muted small">
        Odznak dostaneš za vlastní výsledek, ne za srovnání s ostatními. Za oblast ho získáš od {hranice} %.
      </p>
      <ul className="odznaky">
        {odznaky.map((o) => (
          <li key={o.klic}>
            <span className="odznak-ikona" aria-hidden="true">★</span>
            <span>
              <strong>{o.nazev}</strong>
              <span className="small muted" style={{ display: 'block' }}>{o.popis}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
