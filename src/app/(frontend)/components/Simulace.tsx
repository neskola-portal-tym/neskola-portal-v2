/**
 * Náhled „Zobrazit jako“: žádný pruh navíc. Jen neviditelná značka, podle které se v horní navigaci
 * schová týmové menu (student ani učitel ho nevidí) a zůstane jen odkaz „Zpět na přehled“.
 */
export function Simulace({ kdo }: { kdo?: string; zpet?: string }) {
  return <span className="nahled-jako" hidden data-kdo={kdo} />
}
