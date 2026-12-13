import Link from 'next/link'

/** Žlutý pruh nad náhledem „Zobrazit jako“. Štítek SIMULACE je už v horní liště, tady se neopakuje. */
export function Simulace({ kdo, zpet = '/tym' }: { kdo: string; zpet?: string }) {
  return (
    <div className="note" role="note" style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <span>
        Takhle to vidí <strong>{kdo}</strong>. Je to náhled pro tým IT NeŠkoly.
      </span>
      <Link href={zpet}>Zpět na přehled náboru</Link>
    </div>
  )
}
