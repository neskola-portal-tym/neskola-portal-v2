/**
 * GET /api/souhrny/trida/:id — souhrn třídy pro učitele (nebo tým).
 *
 * 401 nepřihlášený · 403 cizí třída · 200 { stav: 'malo-dat' } pod prahem · 200 { stav: 'ok', ... }
 * Agregace počítá server (src/lib/data.ts), jednotlivé výsledky nikdy neodejdou.
 */
import type { Endpoint } from 'payload'
import type { Uzivatel } from '../access/role'
import { souhrnTridy } from '../lib/data'

export const souhrnTridyEndpoint: Endpoint = {
  path: '/souhrny/trida/:id',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return Response.json({ chyba: 'Nejsi přihlášený.' }, { status: 401 })
    const id = req.routeParams?.id as string | undefined
    if (!id || !/^\d+$/.test(id)) return Response.json({ chyba: 'Neplatná třída.' }, { status: 400 })

    const souhrn = await souhrnTridy(req.payload, req.user as unknown as Uzivatel, id)
    if (souhrn.stav === 'nepovoleno') return Response.json({ chyba: 'K této třídě nemáš přístup.' }, { status: 403 })
    return Response.json(souhrn, { headers: { 'Cache-Control': 'private, no-store' } })
  },
}
