/**
 * GET /tym/export — tabulka souhrnů po školách a třídách (CSV, otevře se v Excelu).
 * Jen pro roli tým. Jen souhrny: žádné přezdívky, žádné odkazy ani tokeny.
 * Průměry se ukážou až od MIN_HRACU_SOUHRN dohraných hráčů, jinak „málo dat“.
 */
import { NextResponse } from 'next/server'
import { KOMPETENCE_KLICE, MIN_HRACU_SOUHRN } from '@/lib/hra'
import { nactiKompetence } from '@/lib/data'
import { aktualniUzivatel, ziskejPayload } from '@/lib/server'
import type { Hraci, Vysledky } from '@/payload-types'

export const dynamic = 'force-dynamic'

const prumer = (xs: Array<number | null | undefined>) => {
  const p = xs.filter((x): x is number => typeof x === 'number')
  return p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : null
}

// Buňka pro Excel: uvozovky, a text začínající = + - @ se nesmí tvářit jako vzorec
function bunka(v: string | number | null): string {
  let s = v === null ? '' : String(v)
  if (/^[=+\-@]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export async function GET() {
  const user = await aktualniUzivatel()
  if (user?.role !== 'tym') return new NextResponse('Nenalezeno', { status: 404 })

  const payload = await ziskejPayload()
  const [hraciR, vysledkyR, K] = await Promise.all([
    payload.find({ collection: 'hraci', depth: 1, pagination: false, user, overrideAccess: false }),
    payload.find({ collection: 'vysledky', depth: 0, pagination: false, user, overrideAccess: false }),
    nactiKompetence(payload),
  ])
  const vysledekHrace = new Map((vysledkyR.docs as Vysledky[]).map((v) => [typeof v.hrac === 'object' ? v.hrac.id : v.hrac, v]))

  const skupiny = new Map<string, { skola: string; trida: string; hraci: Hraci[] }>()
  for (const h of hraciR.docs as Hraci[]) {
    const skola = h.verejnost ? 'Veřejnost' : typeof h.skola === 'object' && h.skola ? h.skola.nazev : '?'
    const trida = h.verejnost ? '' : typeof h.trida === 'object' && h.trida ? h.trida.nazev : '?'
    const klic = `${skola}|${trida}`
    const s = skupiny.get(klic) ?? { skola, trida, hraci: [] }
    s.hraci.push(h)
    skupiny.set(klic, s)
  }

  const hlavicka = ['Škola', 'Třída', 'Hráčů', 'Dohrálo', 'Průměr celkem (%)', ...KOMPETENCE_KLICE.map((k) => `${K[k]?.nazev ?? k} (%)`)]
  const radky: Array<Array<string | number | null>> = [hlavicka]
  for (const s of [...skupiny.values()].sort((a, b) => a.skola.localeCompare(b.skola, 'cs') || a.trida.localeCompare(b.trida, 'cs'))) {
    const dohrali = s.hraci.map((h) => vysledekHrace.get(h.id)).filter((v): v is Vysledky => !!v?.dokonceno)
    const dost = dohrali.length >= MIN_HRACU_SOUHRN
    radky.push([
      s.skola,
      s.trida,
      s.hraci.length,
      dohrali.length,
      dost ? prumer(dohrali.map((v) => v.celkem?.skore)) : 'málo dat',
      ...KOMPETENCE_KLICE.map((k) => (dost ? prumer(dohrali.map((v) => v.kompetence?.[k]?.skore)) : 'málo dat')),
    ])
  }

  // Středník a BOM: český Excel to otevře rovnou s diakritikou ve sloupcích
  const csv = '﻿' + radky.map((r) => r.map(bunka).join(';')).join('\r\n') + '\r\n'
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="souhrn-naboru.csv"',
      'Cache-Control': 'no-store',
    },
  })
}
