/**
 * Testy src/lib/data.ts (část pnpm test). Běží proti databázi naplněné seedem.
 * Pokrývají zbylé body zadání: neplatný token → nic (stránka pak vrátí 404),
 * souhrn pod prahem bez čísel, souhrn cizí třídy učitel nedostane.
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { nactiHraceDleTokenu, nactiTridy, pasmoSkore, souhrnTridy } from '../../src/lib/data'
import { VYCHOZI_PASMA } from '../../src/import/texty'

let payload: Payload
const uzivatel = async (email: string) => {
  const r = await payload.find({ collection: 'uzivatele', where: { email: { equals: email } }, depth: 0, overrideAccess: true })
  return { ...r.docs[0], collection: 'uzivatele' as const }
}
const trida = async (kod: string) =>
  (await payload.find({ collection: 'tridy', where: { kod: { equals: kod } }, overrideAccess: true })).docs[0].id

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('student: nactiHraceDleTokenu', () => {
  it('neplatný token vrátí null (stránka ukáže 404)', async () => {
    expect(await nactiHraceDleTokenu(payload, 'neexistuje')).toBeNull()
    expect(await nactiHraceDleTokenu(payload, 'A'.repeat(32))).toBeNull()
    expect(await nactiHraceDleTokenu(payload, '123401')).toBeNull() // herní kód není token
  })

  it('platný token vrátí jen vlastní výsledek, bez ID, tokenu a třídy', async () => {
    const h = (await payload.find({ collection: 'hraci', limit: 1, overrideAccess: true })).docs[0]
    const r = await nactiHraceDleTokenu(payload, h.token as string)
    expect(r?.prezdivka).toBe(h.prezdivka)
    const json = JSON.stringify(r)
    expect(json).not.toContain(h.token as string)
    expect(r).not.toHaveProperty('id')
    expect(r).not.toHaveProperty('trida')
    expect(r).not.toHaveProperty('skola')
  })
})

describe('učitel: souhrnTridy', () => {
  it('souhrn pod prahem (4.B, 4 hráči) neobsahuje čísla', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    const r = await souhrnTridy(payload, user, await trida('javorova-4b'))
    expect(r).toEqual({ stav: 'malo-dat' })
    expect(JSON.stringify(r)).not.toMatch(/\d/)
  })

  it('nedostane souhrn cizí třídy', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    expect(await souhrnTridy(payload, user, await trida('ulesa-2c'))).toEqual({ stav: 'nepovoleno' })
  })

  it('souhrn vlastní třídy nad prahem má jen průměry, žádné jednotlivce', async () => {
    const user = await uzivatel('ucitel.ulesa@demo.test')
    const r = await souhrnTridy(payload, user, await trida('ulesa-2c'))
    expect(r.stav).toBe('ok')
    if (r.stav === 'ok') {
      expect(r.pocetDohralo).toBeGreaterThanOrEqual(5)
      expect(Object.keys(r).sort()).toEqual(['celkem', 'kompetence', 'odpadani', 'pocetDohralo', 'pocetHracu', 'stav'])
      // „kde žáci odpadají“: jen počty po aktech, žádná jména ani ID
      expect(r.odpadani.map((a) => Object.keys(a).sort().join())).toEqual(['akt,dokoncilo', 'akt,dokoncilo', 'akt,dokoncilo'])
    }
  })

  it('nactiTridy vrátí jen třídy učitele', async () => {
    const user = await uzivatel('ucitel.ulesa@demo.test')
    expect((await nactiTridy(payload, user)).map((t) => t.kod)).toEqual(['ulesa-2c'])
  })
})

describe('pásma', () => {
  it('přiřadí štítek podle skóre', () => {
    expect(pasmoSkore(90, VYCHOZI_PASMA)?.nazev).toBe('Výjimečná silná stránka')
    expect(pasmoSkore(70, VYCHOZI_PASMA)?.nazev).toBe('Silná stránka')
    expect(pasmoSkore(55, VYCHOZI_PASMA)?.nazev).toBe('Dobrý základ')
    expect(pasmoSkore(10, VYCHOZI_PASMA)?.nazev).toBe('Prostor k rozvoji')
    expect(pasmoSkore(null, VYCHOZI_PASMA)).toBeNull()
  })
})
