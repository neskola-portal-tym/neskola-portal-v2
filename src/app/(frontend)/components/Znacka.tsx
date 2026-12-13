import { Psani } from './Psani'

/**
 * Dekorativní značka nad nadpisem: závorky z grafického manuálu s „příkazem“, který se napíše.
 * Jen výzdoba (aria-hidden), čtečky obrazovky ji přeskočí.
 */
export function Znacka({ text }: { text: string }) {
  return (
    <div className="bar bar-text" aria-hidden="true">
      <span>
        &gt; <Psani text={text} />
      </span>
    </div>
  )
}
