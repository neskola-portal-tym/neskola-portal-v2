import type { Odznak } from '@/lib/odznaky'
import { KopirovatShrnuti } from './KopirovatShrnuti'

/** Karta „Tvoje odznaky“: ukazuje jen získané odznaky, k čemu jsou a jak se dají použít. Žádné pořadí. */
export function Odznaky({ odznaky, hranice, bootcampOdkaz }: { odznaky: Odznak[]; hranice: number; bootcampOdkaz?: string | null }) {
  if (odznaky.length === 0) return null
  const shrnuti = `Moje odznaky z náborové hry IT NeŠkoly: ${odznaky.map((o) => o.nazev).join(', ')}.`
  return (
    <section className="card" id="odznaky" aria-labelledby="odznaky-nadpis">
      <h2 id="odznaky-nadpis">Tvoje odznaky</h2>
      <p className="muted small">
        Odznak dostaneš za vlastní výsledek, ne za srovnání s ostatními. Za oblast ho získáš od {hranice} %.
      </p>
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
      <div className="tipbox" style={{ marginTop: 16 }}>
        <h3>K čemu ti jsou</h3>
        <p style={{ margin: '0 0 10px' }}>
          Ukazují, v čem jsi dobrý/á, a můžeš je použít při přihlášce na bootcamp IT NeŠkoly. Napiš do ní, jaké odznaky máš, nebo si zkopíruj shrnutí.
        </p>
        <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: 0 }}>
          <KopirovatShrnuti text={shrnuti} />
          {bootcampOdkaz && (
            <a className="btn" href={bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Přihlásit se na bootcamp
            </a>
          )}
        </p>
      </div>
    </section>
  )
}
