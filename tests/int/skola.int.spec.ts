/**
 * Testy souhrnu školy a nového odkazu pro studenta (část pnpm test).
 * Seed: SŠ Javorová má 3.A (8 dohraných) a 4.B (3 dohraní, pod prahem),
 * Gymnázium U Lesa má 2.C (10) a 3.C (8).
 */
import config from '@payload-config'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { souhrnSkolyEndpoint } from '../../src/endpoints/souhrny'
import { nactiHraceDleTokenu, souhrnSkoly, vydejNovyOdkaz } from '../../src/lib/data'

let payload: Payload
const uzivatel = async (email: string) => {
  const r = await payload.find({ collection: 'uzivatele', where: { email: { equals: email } }, depth: 0, overrideAccess: true })
  return { ...r.docs[0], collection: 'uzivatele' as const }
}
const skola = async (kod: string) =>
  String((await payload.find({ collection: 'skoly', where: { kod: { equals: kod } }, overrideAccess: true })).docs[0].id)

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('souhrn školy', () => {
  it('vlastní škola nad prahem vrátí průměry školy i všech škol', async () => {
    const r = await souhrnSkoly(payload, await uzivatel('ucitel.ulesa@demo.test'), await skola('ulesa'))
    expect(r.stav).toBe('ok')
    if (r.stav === 'ok') {
      expect(r.pocetDohralo).toBe(18)
      expect(r.prumerSkol).not.toBeNull()
    }
  })

  it('cizí škola → nepovoleno, endpoint 403', async () => {
    const ucitel = await uzivatel('ucitel.javorova@demo.test')
    expect(await souhrnSkoly(payload, ucitel, await skola('ulesa'))).toEqual({ stav: 'nepovoleno' })
    const res = await souhrnSkolyEndpoint.handler({ payload, user: ucitel, routeParams: { id: await skola('ulesa') } } as unknown as PayloadRequest)
    expect(res.status).toBe(403)
  })

  it('nepřihlášený na endpoint dostane 401', async () => {
    const res = await souhrnSkolyEndpoint.handler({ payload, user: null, routeParams: { id: await skola('ulesa') } } as unknown as PayloadRequest)
    expect(res.status).toBe(401)
  })

  it('nejde dopočítat malou třídu: škola minus 3.A = 3 hráči → žádná čísla', async () => {
    const res = await souhrnSkolyEndpoint.handler({
      payload,
      user: await uzivatel('ucitel.javorova@demo.test'),
      routeParams: { id: await skola('javorova') },
    } as unknown as PayloadRequest)
    expect(res.status).toBe(200)
    const text = await res.text()
    expect(JSON.parse(text)).toEqual({ stav: 'malo-dat', duvod: 'dopocitani' })
    expect(text).not.toMatch(/\d/)
  })
})

describe('nový odkaz pro studenta', () => {
  it('tým vydá nový token, starý odkaz přestane platit', async () => {
    const h = (await payload.find({ collection: 'hraci', limit: 1, sort: 'id', overrideAccess: true })).docs[0]
    const stary = h.token as string
    const novy = await vydejNovyOdkaz(payload, await uzivatel('tym@demo.test'), h.id)
    expect(novy).toMatch(/^[A-Za-z0-9_-]{32}$/)
    expect(novy).not.toBe(stary)
    expect(await nactiHraceDleTokenu(payload, stary)).toBeNull()
    expect((await nactiHraceDleTokenu(payload, novy as string))?.prezdivka).toBe(h.prezdivka)
  })

  it('učitel nový odkaz vydat nesmí', async () => {
    const h = (await payload.find({ collection: 'hraci', limit: 1, sort: 'id', overrideAccess: true })).docs[0]
    expect(await vydejNovyOdkaz(payload, await uzivatel('ucitel.javorova@demo.test'), h.id)).toBeNull()
    const poTom = await payload.findByID({ collection: 'hraci', id: h.id, overrideAccess: true })
    expect(poTom.token).toBe(h.token)
  })
})
