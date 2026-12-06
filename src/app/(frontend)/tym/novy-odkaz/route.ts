/**
 * POST /tym/novy-odkaz — tým vydá hráči nový odkaz /v/<token>, starý přestane platit.
 * Formulář je na stránce /tym. Jen pro roli tým; kontrolu dělá vydejNovyOdkaz().
 */
import { NextResponse } from 'next/server'
import type { Uzivatel } from '@/access/role'
import { vydejNovyOdkaz } from '@/lib/data'
import { aktualniUzivatel, ziskejPayload } from '@/lib/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const user = await aktualniUzivatel()
  if (user?.role !== 'tym') return new NextResponse('Nenalezeno', { status: 404 })

  const form = await request.formData()
  const id = String(form.get('hrac') ?? '')
  const payload = await ziskejPayload()
  const token = await vydejNovyOdkaz(payload, user as unknown as Uzivatel, id)

  const zpet = new URL('/tym', request.url)
  zpet.searchParams.set(token ? 'novy' : 'chyba', token ? id : '1')
  return NextResponse.redirect(zpet, { status: 303 })
}
