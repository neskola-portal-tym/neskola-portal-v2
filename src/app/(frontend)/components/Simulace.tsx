import Link from 'next/link'

/** Náhled „Zobrazit jako“: jen malý odkaz zpět. Štítek SIMULACE je jen v horní liště (layout). */
export function Simulace({ zpet = '/tym' }: { kdo?: string; zpet?: string }) {
  return (
    <p style={{ margin: '0 0 16px' }}>
      <Link href={zpet}>← Zpět na přehled náboru</Link>
    </p>
  )
}
