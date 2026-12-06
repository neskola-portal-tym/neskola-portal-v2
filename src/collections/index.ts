/**
 * Všechny kolekce a globaly na jednom místě. V payload.config.ts stačí:
 *
 *   import { kolekce, globaly } from './collections'
 *   export default buildConfig({
 *     admin: { user: 'uzivatele' },
 *     collections: kolekce,
 *     globals: globaly,
 *     ...
 *   })
 */
import { DalsiKroky } from '../globals/DalsiKroky'
import { Hraci } from './Hraci'
import { Kompetence } from './Kompetence'
import { Skoly } from './Skoly'
import { Tridy } from './Tridy'
import { Uzivatele } from './Uzivatele'
import { Vysledky } from './Vysledky'

export const kolekce = [Uzivatele, Skoly, Tridy, Hraci, Vysledky, Kompetence]
export const globaly = [DalsiKroky]
