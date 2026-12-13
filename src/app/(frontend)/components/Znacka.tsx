/**
 * Dekorativní značka nad nadpisem: závorky z grafického manuálu s „příkazem“ a blikajícím kurzorem.
 * Jen výzdoba (aria-hidden), čtečky obrazovky ji přeskočí.
 */
export function Znacka({ text }: { text: string }) {
  return (
    <div className="bar bar-text" aria-hidden="true">
      <span>&gt; {text}</span>
      <i className="kurzor" />
    </div>
  )
}
