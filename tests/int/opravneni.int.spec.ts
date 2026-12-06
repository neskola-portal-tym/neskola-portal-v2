/**
 * Testy oprávnění (část pnpm test). Běží proti databázi naplněné seedem.
 * Jednáme za přihlášeného uživatele, proto VŽDY overrideAccess: false + user.
 *
 * Zbylé dva testy ze zadání (neplatný token → 404, souhrn pod prahem bez čísel)
 * přibudou se stránkou /v/<token> a endpointem souhrnů.
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { adminJenTym } from '../../src/access/pravidla'

let payload: Payload
const uzivatel = async (email: string) => {
  const r = await payload.find({ collection: 'uzivatele', where: { email: { equals: email } }, depth: 0, overrideAccess: true })
  return { ...r.docs[0], collection: 'uzivatele' as const }
}

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('učitel', () => {
  it('přes /api/hraci nedostane nic', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    await expect(payload.find({ collection: 'hraci', user, overrideAccess: false })).rejects.toThrow()
  })

  it('přes /api/vysledky nedostane nic', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    await expect(payload.find({ collection: 'vysledky', user, overrideAccess: false })).rejects.toThrow()
  })

  it('vidí jen své třídy, cizí ne', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    const r = await payload.find({ collection: 'tridy', user, overrideAccess: false, depth: 0 })
    expect(r.docs.map((t) => t.kod).sort()).toEqual(['javorova-3a', 'javorova-4b'])

    const cizi = await payload.find({ collection: 'tridy', where: { kod: { equals: 'ulesa-2c' } }, overrideAccess: true })
    await expect(
      payload.findByID({ collection: 'tridy', id: cizi.docs[0].id, user, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('vidí jen svou školu', async () => {
    const user = await uzivatel('ucitel.ulesa@demo.test')
    const r = await payload.find({ collection: 'skoly', user, overrideAccess: false })
    expect(r.docs.map((s) => s.kod)).toEqual(['ulesa'])
  })

  it('se nedostane do /admin', async () => {
    const ucitel = await uzivatel('ucitel.javorova@demo.test')
    const tym = await uzivatel('tym@demo.test')
    expect(adminJenTym({ req: { user: ucitel } })).toBe(false)
    expect(adminJenTym({ req: { user: tym } })).toBe(true)
  })
})

describe('nepřihlášený', () => {
  it('nedostane hráče, výsledky, třídy ani školy', async () => {
    for (const collection of ['hraci', 'vysledky', 'tridy', 'skoly'] as const) {
      await expect(payload.find({ collection, overrideAccess: false })).rejects.toThrow()
    }
  })

  it('smí číst texty kompetencí (bez osobních údajů)', async () => {
    const r = await payload.find({ collection: 'kompetence', overrideAccess: false })
    expect(r.totalDocs).toBe(5)
  })
})

describe('tým', () => {
  it('vidí všechny hráče, ale token vidí jen on', async () => {
    const tym = await uzivatel('tym@demo.test')
    const r = await payload.find({ collection: 'hraci', user: tym, overrideAccess: false, limit: 100 })
    expect(r.totalDocs).toBe(42)
    expect(r.docs[0].token).toMatch(/^[A-Za-z0-9_-]{32}$/)
  })
})
