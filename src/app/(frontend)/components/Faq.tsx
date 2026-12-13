import type { ReactNode } from 'react'

/** Časté otázky: rozbalovací seznam na konci stránky. Odkaz „Napište nám“ vede na kontakt v patičce. */
export function Faq({ nadpis = 'Časté otázky', polozky }: { nadpis?: string; polozky: Array<{ otazka: string; odpoved: ReactNode }> }) {
  return (
    <section className="card faq" id="faq" aria-labelledby="faq-nadpis">
      <h2 id="faq-nadpis">{nadpis}</h2>
      {polozky.map((p) => (
        <details key={p.otazka}>
          <summary>{p.otazka}</summary>
          <div className="faq-odpoved">{p.odpoved}</div>
        </details>
      ))}
      <p className="small muted" style={{ margin: '14px 0 0' }}>
        Nenašli jste odpověď? <a href="#kontakt">Napište nám</a>, odpovíme.
      </p>
    </section>
  )
}
