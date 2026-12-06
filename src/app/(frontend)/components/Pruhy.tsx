import { BARVY_PASEM, pasmoSkore, type Pasmo } from '@/lib/data'

export type Radek = { label: string; sub?: string; v: number | null; avg?: number | null }

/** Řádky s pruhem: skóre, svislá čárka = průměr, štítek pásma. */
export function Pruhy({ radky, pasma, legendaJa, legendaPrumer }: { radky: Radek[]; pasma: Pasmo[]; legendaJa: string; legendaPrumer?: string }) {
  return (
    <div>
      {radky.map((r, i) => {
        const p = pasmoSkore(r.v, pasma)
        return (
          <div className="row" key={r.label}>
            <div>
              <strong>{r.label}</strong>
              {r.sub && <div className="small muted">{r.sub}</div>}
            </div>
            <div className="track" aria-hidden="true">
              {r.v !== null && (
                <div className="fill" style={{ width: `${r.v}%`, background: p ? BARVY_PASEM[p.barva] : undefined, animationDelay: `${i * 0.07}s` }} />
              )}
              {r.avg != null && <div className="avg" style={{ left: `calc(${r.avg}% - 1px)` }} />}
            </div>
            <div className="num">
              <span>{r.v !== null ? `${r.v} %` : '–'}</span>
              {p && <span className={`pill ${p.barva}`}>{p.nazev}</span>}
            </div>
          </div>
        )
      })}
      <div className="legend">
        <span>
          <i />
          {legendaJa}
        </span>
        {legendaPrumer && (
          <span>
            <i className="a" />
            {legendaPrumer}
          </span>
        )}
      </div>
    </div>
  )
}
