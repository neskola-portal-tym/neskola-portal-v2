/**
 * Test odznaků: pravidla jsou podle vlastního skóre a nikdy podle pořadí.
 */
import { describe, expect, it } from 'vitest'
import { odznakyHrace } from '../../src/lib/odznaky'

const skore = (logicke: number | null, reseni: number | null) => ({
  logicke: { skore: logicke },
  reseni: { skore: reseni },
  zodpovednost: { skore: null },
  uceni: { skore: null },
  analyticke: { skore: null },
})

describe('odznakyHrace', () => {
  it('dá odznak za kompetenci od hranice a odznak za dohrání', () => {
    const o = odznakyHrace({ kompetence: skore(90, 70), dokonceno: true, hranice: 85 })
    expect(o.map((x) => x.klic)).toEqual(['logicke', 'dotazeno'])
  })
  it('pod hranicí odznak za kompetenci nedá, hranice 85 platí včetně', () => {
    expect(odznakyHrace({ kompetence: skore(84, 60), dokonceno: false, hranice: 85 })).toEqual([])
    expect(odznakyHrace({ kompetence: skore(85, null), dokonceno: false, hranice: 85 }).map((x) => x.klic)).toEqual(['logicke'])
  })
  it('nedohraná hra nedostane odznak „Dotaženo do konce“', () => {
    expect(odznakyHrace({ kompetence: skore(null, null), dokonceno: false, hranice: 85 })).toEqual([])
  })
})
