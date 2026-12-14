/** Text rozdělený na věty: první je tučně a zeleně, každá další je na vlastním řádku. Hutný odstavec se tak lépe čte. */
export function ZvyrazniVetu({ text }: { text: string }) {
  const vety = text
    .split(/(?<=[.!?])\s+/)
    .map((v) => v.trim())
    .filter(Boolean)
  if (vety.length < 2) return <>{text}</>
  return (
    <>
      <strong className="vez veta-prvni">{vety[0]}</strong>
      {vety.slice(1).map((v, i) => (
        <span className="veta" key={i}>
          {v}
        </span>
      ))}
    </>
  )
}
