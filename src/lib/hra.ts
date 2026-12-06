/**
 * src/lib/hra.ts — pevná struktura hry (nemění se, proto je v kódu, ne v adminu).
 * Texty ke kompetencím (popisy, tipy) jsou v kolekci `kompetence` a upravují se v adminu.
 */

/** 5 kompetencí z e-mailu s výsledky. */
export const KOMPETENCE_KLICE = ['logicke', 'reseni', 'zodpovednost', 'uceni', 'analyticke'] as const
export type KompetenceKlic = (typeof KOMPETENCE_KLICE)[number]

export const KOMPETENCE_NAZVY: Record<KompetenceKlic, string> = {
  logicke: 'Logické myšlení',
  reseni: 'Řešení problémů',
  zodpovednost: 'Zodpovědnost',
  uceni: 'Učení za běhu',
  analyticke: 'Analytické myšlení',
}

/** 3 akty a 11 úkolů hry. Třetí hodnota = kompetence, kterou úkol hlavně měří (předpoklad). */
export const AKTY: Array<{ nazev: string; ukoly: Array<[string, string, KompetenceKlic]> }> = [
  {
    nazev: 'Akt I',
    ukoly: [
      ['vitriny', 'Vitríny', 'analyticke'],
      ['nahrobky', 'Náhrobky', 'logicke'],
      ['bludiste', 'Bludiště', 'reseni'],
      ['sochy', 'Sochy', 'analyticke'],
    ],
  },
  {
    nazev: 'Akt II',
    ukoly: [
      ['okna', 'Okna', 'logicke'],
      ['svicky', 'Svíčky', 'uceni'],
      ['krypta', 'Krypta', 'reseni'],
    ],
  },
  {
    nazev: 'Akt III',
    ukoly: [
      ['pismena', 'Písmena', 'analyticke'],
      ['rytir', 'Rytíř', 'zodpovednost'],
      ['parkour', 'Parkour', 'uceni'],
      ['klenoty', 'Korunovační klenoty', 'zodpovednost'],
    ],
  },
]

export const UKOLY_KLICE = AKTY.flatMap((a) => a.ukoly.map(([k]) => k))

/** Minimální počet hráčů, od kterého se ukáže souhrn třídy. Lze přepsat proměnnou MIN_HRACU_SOUHRN. */
export const MIN_HRACU_SOUHRN = Number(process.env.MIN_HRACU_SOUHRN ?? 5)
