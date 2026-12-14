/**
 * src/import/texty.ts — výchozí texty převzaté z data.js (v1).
 * Seed je jednou nahraje do databáze. Potom se upravují v administraci, ne tady.
 */
import type { KompetenceKlic } from '../lib/hra'

type Text = {
  nazev: string
  kratce: string
  silnaStranka: string
  tip: string
  kroky: string[]
  odkazy: Array<[string, string]>
  obor: string
  pozice: string[]
}

export const TEXTY_KOMPETENCI: Record<KompetenceKlic, Text> = {
  logicke: {
    nazev: 'Logické myšlení',
    kratce: 'Logika',
    silnaStranka: 'Z pravidel rychle vyvodíš, co platí.',
    tip: 'Zkus 10 minut denně logické hádanky nebo sudoku.',
    kroky: ['Každý den 10 minut logických hádanek.', 'Zkus si naprogramovat jednoduchou hru s pravidly.', 'Vysvětli kamarádovi postup, jak jsi úlohu vyřešil(a).'],
    odkazy: [['Khan Academy: algoritmy', 'https://cs.khanacademy.org/computing/computer-science/algorithms'], ['Code.org: hodina kódu', 'https://code.org/learn']],
    obor: 'Programování a vývoj',
    pozice: ['Programátor/ka', 'Tester/ka softwaru'],
  },
  reseni: {
    nazev: 'Řešení problémů',
    kratce: 'Řešení',
    silnaStranka: 'Složitý úkol rozložíš a najdeš cestu ven.',
    tip: 'U těžké úlohy si nejdřív napiš plán ve 3 krocích, pak teprve zkoušej.',
    kroky: ['Než začneš, napiš si plán ve 3 krocích.', 'Velký problém rozděl na menší části.', 'Když se zasekneš, zkus jiný postup, ne stejný znovu.'],
    odkazy: [['CodinGame: úlohy jako hra', 'https://www.codingame.com/start'], ['Khan Academy: informatika', 'https://cs.khanacademy.org/computing']],
    obor: 'Vývoj a IT podpora',
    pozice: ['Vývojář/ka', 'IT podpora'],
  },
  zodpovednost: {
    nazev: 'Zodpovědnost',
    kratce: 'Zodpovědnost',
    silnaStranka: 'Dotáhneš věci do konce, bez zkratek.',
    tip: 'Rozděl velký úkol na malé kousky a odškrtávej je.',
    kroky: ['Piš si úkoly a termíny do jednoho seznamu.', 'Pracuj v blocích 25 minut bez telefonu.', 'Na konci týdne si zkontroluj, co jsi dotáhl(a).'],
    odkazy: [['Trello: plánování úkolů', 'https://trello.com'], ['Technika Pomodoro', 'https://cs.wikipedia.org/wiki/Technika_Pomodoro']],
    obor: 'Testování a řízení projektů',
    pozice: ['Tester/ka softwaru', 'Projektový manažer/ka'],
  },
  uceni: {
    nazev: 'Učení za běhu',
    kratce: 'Učení',
    silnaStranka: 'Z každého pokusu se rychle poučíš.',
    tip: 'Po nezdaru si zapiš jednu věc, kterou příště uděláš jinak.',
    kroky: ['Po každém nezdaru si zapiš jednu věc, kterou uděláš jinak.', 'Zkus se naučit něco nového za 20 minut a hned to použij.', 'Ptej se, když něčemu nerozumíš.'],
    odkazy: [['Khan Academy', 'https://cs.khanacademy.org'], ['Czechitas: kurzy IT', 'https://www.czechitas.cz']],
    obor: 'IT podpora a junior vývoj',
    pozice: ['IT podpora', 'Junior vývojář/ka'],
  },
  analyticke: {
    nazev: 'Analytické myšlení',
    kratce: 'Analýza',
    silnaStranka: 'V datech a detailech vidíš souvislosti.',
    tip: 'Udělej si tabulku vlastních výdajů a graf.',
    kroky: ['Udělej si tabulku vlastních výdajů a graf.', 'U zprávy s čísly si zkus najít, co z nich opravdu plyne.', 'Porovnávej data ze dvou zdrojů.'],
    odkazy: [['Kaggle Learn: data zdarma', 'https://www.kaggle.com/learn'], ['Khan Academy: statistika', 'https://cs.khanacademy.org/math/statistics-probability']],
    obor: 'Data a analýza',
    pozice: ['Datový analytik/čka', 'Business analytik/čka'],
  },
}

/** Jedna sada pásem podle skóre v % (převzato z pasmoSkore v data.js). Upravitelné v adminu. */
export const VYCHOZI_PASMA = [
  { odSkore: 85, nazev: 'Výjimečná silná stránka', barva: 'top' as const },
  { odSkore: 65, nazev: 'Silná stránka', barva: 'ok' as const },
  { odSkore: 50, nazev: 'Dobrý základ', barva: 'mid' as const },
  { odSkore: 0, nazev: 'Prostor k rozvoji', barva: 'dev' as const },
]

export const VYCHOZI_DALSI_KROKY = {
  bootcampOdkaz: '',
  textDohrano: 'Tvoje silné stránky se hodí do IT. Podívej se, jak vypadá bootcamp IT NeŠkoly.',
  textNedohrano: 'Hru jsi zatím nedohrál(a), proto vidíš jen část výsledku. Dohraj ji a uvidíš celý obrázek.',
}
