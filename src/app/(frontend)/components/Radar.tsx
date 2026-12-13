import { KOMPETENCE_KLICE, type KompetenceKlic } from '@/lib/hra'

type Rada = { hodnoty: Record<KompetenceKlic, number | null>; trida: 'ja' | 'prumer' }

/** Paprskový graf kompetencí (pavučina). Ukazuje jen skóre a průměr, žádné pořadí. */
export function Radar({ rady, popisky, popis }: { rady: Rada[]; popisky: Record<KompetenceKlic, string>; popis: string }) {
  const R = 98
  const n = KOMPETENCE_KLICE.length
  const bod = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    return [(Math.cos(a) * R * v) / 100, (Math.sin(a) * R * v) / 100]
  }
  const body = (f: (i: number) => number) =>
    KOMPETENCE_KLICE.map((_, i) => bod(i, f(i)).map((x) => x.toFixed(1)).join(',')).join(' ')

  return (
    <svg viewBox="-90 0 540 300" className="radar" role="img" aria-label={popis}>
      <g transform="translate(180,150)">
        {[20, 40, 60, 80, 100].map((v) => (
          <polygon key={v} points={body(() => v)} className="rdr-grid" />
        ))}
        {KOMPETENCE_KLICE.map((k, i) => {
          const [x, y] = bod(i, 100)
          return <line key={k} x1="0" y1="0" x2={x.toFixed(1)} y2={y.toFixed(1)} className="rdr-grid" />
        })}
        {rady.map((r) => (
          <g key={r.trida} className="rdr-grow">
            <polygon points={body((i) => r.hodnoty[KOMPETENCE_KLICE[i]] ?? 0)} className={`rdr-area rdr-${r.trida}`} />
            {r.trida === 'ja' &&
              KOMPETENCE_KLICE.map((k, i) => {
                const [x, y] = bod(i, r.hodnoty[k] ?? 0)
                return <circle key={k} cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.5" className="rdr-dot" />
              })}
          </g>
        ))}
        {KOMPETENCE_KLICE.map((k, i) => {
          const [x, y] = bod(i, 122)
          const kotva = Math.abs(x) < 8 ? 'middle' : x > 0 ? 'start' : 'end'
          return (
            <text key={k} x={x.toFixed(1)} y={(y + 4).toFixed(1)} textAnchor={kotva} className="rdr-label">
              {popisky[k]}
            </text>
          )
        })}
      </g>
    </svg>
  )
}
