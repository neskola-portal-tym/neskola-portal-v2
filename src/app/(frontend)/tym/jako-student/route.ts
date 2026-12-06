/**
 * /tym/jako-student?hrac=<id> — přesměruje tým na stránku studenta se štítkem SIMULACE.
 * Jen pro tým a jen v demo režimu.
 */
import { NextResponse } from 'next/server'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const user = await aktualniUzivatel()
  if (!DEMO_MODE || user?.role !== 'tym') return new NextResponse('Nenalezeno', { status: 404 })

  const id = new URL(request.url).searchParams.get('hrac') ?? ''
  if (!/^\d+$/.test(id)) return new NextResponse('Nenalezeno', { status: 404 })

  const payload = await ziskejPayload()
  const hrac = await payload.findByID({ collection: 'hraci', id, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!hrac?.token) return new NextResponse('Nenalezeno', { status: 404 })

  return NextResponse.redirect(new URL(`/v/${hrac.token}?nahled=1`, request.url), { status: 303 })
}
