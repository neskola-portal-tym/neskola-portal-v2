/** První věta tučně a zeleně, zbytek běžným písmem. Dělá z hutného odstavce přehlednější text. */
export function ZvyrazniVetu({ text }: { text: string }) {
  const m = text.match(/^(.+?[.!?])(\s+|$)([\s\S]*)$/)
  if (!m || !m[3]) return <>{text}</>
  return (
    <>
      <strong className="vez">{m[1]}</strong> {m[3]}
    </>
  )
}
