/**
 * Testy rozložení žáků do pásem (graf u třídy). Běží proti databázi naplněné seedem.
 * Třída pod prahem a cizí třída nedostanou nic, třída nad prahem jen počty.
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { VYCHOZI_PASMA } from '../../src/import/texty'
import { souhrnTridy } from '../../src/lib/data'
import { rozlozeniTridy } from '../../src/lib/rozlozeni'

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

describe('učitel: rozlozeniTridy', () => {
  it('třída nad prahem vrátí jen počty, které dají dohromady počet dohrálo', async () => {
    const user = await uzivatel('ucitel.ulesa@demo.test')
    const id = await trida('ulesa-2c')
    const r = await rozlozeniTridy(payload, user, id, VYCHOZI_PASMA)
    const souhrn = await souhrnTridy(payload, user, id)
    expect(r).not.toBeNull()
    expect(souhrn.stav).toBe('ok')
    if (r && souhrn.stav === 'ok') {
      expect(r.map((p) => Object.keys(p).sort().join())).toEqual(Array(r.length).fill('barva,nazev,pocet'))
      expect(r.reduce((s, p) => s + p.pocet, 0)).toBe(souhrn.pocetDohralo)
    }
  })

  it('třída pod prahem (4.B, 4 hráči) nedostane nic', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    expect(await rozlozeniTridy(payload, user, await trida('javorova-4b'), VYCHOZI_PASMA)).toBeNull()
  })

  it('cizí třída nedostane nic', async () => {
    const user = await uzivatel('ucitel.javorova@demo.test')
    expect(await rozlozeniTridy(payload, user, await trida('ulesa-2c'), VYCHOZI_PASMA)).toBeNull()
  })
})
