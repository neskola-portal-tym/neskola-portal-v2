/**
 * Barva bubliny dovednosti podle procent: čím víc procent, tím sytější zelená.
 * Nízké hodnoty jsou šedé (prázdná/šedá barva z našeho schématu), vysoké tmavě zelené.
 *
 * Proč skok u 65 %: na středně syté zelené by nešel dobře číst ani tmavý, ani bílý text
 * (kontrast pod 4,5 : 1). Pod 65 % proto barva sytí jen do světlejší zelené s tmavým textem,
 * od 65 % (pásmo „Silná stránka“) začíná rovnou sytá zelená s bílým textem.
 * --tl = podíl zelené ve světlém režimu, --td = v tmavém režimu (tam se barvy otáčí).
 */
export const PRAH_SILNA = 65

export function bublinaStyl(procenta: number): { className: string; vars: Record<string, string> } {
  const p = Math.max(0, Math.min(100, procenta))
  const silna = p >= PRAH_SILNA
  const tl = silna ? 0.8 + ((p - PRAH_SILNA) / (100 - PRAH_SILNA)) * 0.2 : (p / PRAH_SILNA) * 0.6
  const td = silna ? 0.65 + ((p - PRAH_SILNA) / (100 - PRAH_SILNA)) * 0.35 : (p / PRAH_SILNA) * 0.38
  return {
    className: silna ? 'bub silna' : 'bub',
    vars: { '--tl': tl.toFixed(3), '--td': td.toFixed(3) },
  }
}
