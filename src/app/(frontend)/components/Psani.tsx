/**
 * Nadpis, který se „píše“ po znacích (čistě v CSS, bez JavaScriptu).
 * Čtečky obrazovky dostanou celý text hned, lidé s vypnutými animacemi také.
 * `hl` je zvýrazněná (zelená) část uprostřed, `konec` text za ní.
 */
export function Psani({ text, hl, konec, zpozdeni = 0 }: { text: string; hl?: string; konec?: string; zpozdeni?: number }) {
  const casti = [
    { t: text, c: '' },
    ...(hl ? [{ t: hl, c: 'hl' }] : []),
    ...(konec ? [{ t: konec, c: '' }] : []),
  ]
  const celek = casti.map((c) => c.t).join('')
  // celé psaní trvá nejvýš ~1,4 s, i u dlouhých nadpisů
  const krok = Math.min(28, 1400 / Math.max(1, celek.length))
  let i = 0
  return (
    <>
      <span className="psani-sr">{celek}</span>
      <span className="psani-vis" aria-hidden="true">
        {casti.map((c, ci) => (
          <span key={ci} className={c.c || undefined}>
            {c.t.split(/(\s+)/).map((w, wi) => {
              if (w === '') return null
              if (/^\s+$/.test(w)) {
                i += w.length
                return ' '
              }
              return (
                <span key={wi} className="psani-slovo">
                  {[...w].map((ch, k) => (
                    <span key={k} className="psani-znak" style={{ animationDelay: `${Math.round(zpozdeni + i++ * krok)}ms` }}>
                      {ch}
                    </span>
                  ))}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </>
  )
}
