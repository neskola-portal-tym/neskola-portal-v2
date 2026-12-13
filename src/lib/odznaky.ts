/**
 * Odznaky za silné stránky. Pravidla jsou pevná a podle vlastního skóre hráče,
 * nikdy podle pořadí nebo srovnání s ostatními. Dostat je může každý, kdo splní pravidlo.
 *
 * Odznak za kompetenci: skóre v ní dosáhne na první (nejvyšší) pásmo z administrace
 * (ve výchozím nastavení 85 % a víc, tedy „Výjimečná silná stránka“).
 * Odznak „Dotaženo do konce“: hráč hru dohrál.
 */
import type { KompetenceKlic } from './hra'
import { KOMPETENCE_KLICE } from './hra'

export type Odznak = { klic: string; nazev: string; popis: string }

const ZA_KOMPETENCI: Record<KompetenceKlic, { nazev: string; popis: string }> = {
  logicke: { nazev: 'Logická hlava', popis: 'Logické myšlení máš ve výjimečném pásmu.' },
  reseni: { nazev: 'Zdatný řešitel', popis: 'Řešení problémů ti jde výjimečně dobře.' },
  zodpovednost: { nazev: 'Spolehlivá opora', popis: 'Zodpovědnost máš ve výjimečném pásmu.' },
  uceni: { nazev: 'Rychlé učení', popis: 'Učení za běhu ti jde výjimečně dobře.' },
  analyticke: { nazev: 'Analytické oko', popis: 'Analytické myšlení máš ve výjimečném pásmu.' },
}

export function odznakyHrace(args: {
  kompetence: Record<KompetenceKlic, { skore: number | null }>
  dokonceno: boolean
  /** Hranice nejvyššího pásma (např. 85). */
  hranice: number
}): Odznak[] {
  const hotove: Odznak[] = []
  for (const k of KOMPETENCE_KLICE) {
    const s = args.kompetence[k]?.skore
    if (typeof s === 'number' && s >= args.hranice) hotove.push({ klic: k, ...ZA_KOMPETENCI[k] })
  }
  if (args.dokonceno) hotove.push({ klic: 'dotazeno', nazev: 'Dotaženo do konce', popis: 'Hru jsi dohrál/a až do konce.' })
  return hotove
}
