/**
 * Test endpointu GET /api/souhrny/trida/:id (handler voláme přímo, se skutečnou databází).
 */
import config from '@payload-config'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { souhrnTridyEndpoint } from '../../src/endpoints/souhrny'

let payload: Payload
const uzivatel = async (email: string) =>
  (await payload.find({ collection: 'uzivatele', where: { email: { equals: email } }, depth: 0, overrideAccess: true })).docs[0]
const trida = async (kod: string) =>
  String((await payload.find({ collection: 'tridy', where: { kod: { equals: kod } }, overrideAccess: true })).docs[0].id)
const zavolej = (user: unknown, id: string) =>
  souhrnTridyEndpoint.handler({ payload, user, routeParams: { id } } as unknown as PayloadRequest)

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('GET /api/souhrny/trida/:id', () => {
  it('nepřihlášený dostane 401', async () => {
    expect((await zavolej(null, await trida('javorova-3a'))).status).toBe(401)
  })

  it('učitel na cizí třídu dostane 403', async () => {
    const r = await zavolej(await uzivatel('ucitel.javorova@demo.test'), await trida('ulesa-2c'))
    expect(r.status).toBe(403)
  })

  it('pod prahem vrátí jen „málo dat“ bez čísel', async () => {
    const r = await zavolej(await uzivatel('ucitel.javorova@demo.test'), await trida('javorova-4b'))
    expect(r.status).toBe(200)
    const text = await r.text()
    expect(JSON.parse(text)).toEqual({ stav: 'malo-dat' })
    expect(text).not.toMatch(/\d/)
  })

  it('vlastní třída nad prahem vrátí průměry', async () => {
    const r = await zavolej(await uzivatel('ucitel.javorova@demo.test'), await trida('javorova-3a'))
    expect(r.status).toBe(200)
    expect((await r.json()).stav).toBe('ok')
  })
})
