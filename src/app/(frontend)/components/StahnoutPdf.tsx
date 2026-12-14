'use client'

/**
 * Tlačítko „Stáhnout souhrn (PDF)“ pro učitele.
 * Otevře tisk prohlížeče, kde jde zvolit „Uložit jako PDF“. Předtím rozbalí všechna doporučení
 * a časté otázky, aby byly v PDF celé. Vzhled pro tisk je ve styles.css (@media print).
 */
export function StahnoutPdf({ popis = 'Stáhnout souhrn (PDF)' }: { popis?: string }) {
  function tisk() {
    const zavrene = Array.from(document.querySelectorAll('details:not([open])'))
    zavrene.forEach((d) => d.setAttribute('open', ''))
    const vratit = () => {
      zavrene.forEach((d) => d.removeAttribute('open'))
      window.removeEventListener('afterprint', vratit)
    }
    window.addEventListener('afterprint', vratit)
    window.print()
  }
  return (
    <button type="button" className="btn ghost stahnout-pdf" onClick={tisk}>
      {popis}
    </button>
  )
}
