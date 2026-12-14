import { pasmoSkore } from '@/lib/data'
import { VYCHOZI_PASMA } from '@/import/texty'

/**
 * Procento v barevném kruhu. Barva kruhu podle pásma (stejné hranice jako štítky pásem).
 * Velikosti: s, m, l, xl. Volitelný popisek se ukáže pod číslem (jen u větších kruhů).
 */
export function Kruh({
  hodnota,
  velikost = 'l',
  popisek,
  text,
}: {
  hodnota: number | null | undefined
  velikost?: 's' | 'm' | 'l' | 'xl'
  popisek?: string
  /** Text uprostřed místo procent (třeba „8/9“). Kruh se i tak plní podle hodnoty. */
  text?: string
}) {
  const p = typeof hodnota === 'number' ? Math.max(0, Math.min(100, hodnota)) : 0
  const pasmo = typeof hodnota === 'number' ? pasmoSkore(hodnota, VYCHOZI_PASMA) : null
  return (
    <div
      className={`kruh ${velikost} ${pasmo?.barva ?? ''}`}
      style={{ ['--p' as string]: p }}
      role="img"
      aria-label={typeof hodnota === 'number' ? `${text ?? `${hodnota} %`}${popisek ? `, ${popisek}` : ''}${pasmo ? `, ${pasmo.nazev}` : ''}` : 'bez dat'}
    >
      <span className="in">
        {typeof hodnota === 'number' ? (text ?? `${hodnota} %`) : '–'}
        {popisek && <small>{popisek}</small>}
      </span>
    </div>
  )
}
