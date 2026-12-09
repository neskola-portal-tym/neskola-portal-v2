/**
 * src/seed.ts — naplní databázi fiktivními daty a demo účty. Spouští se: pnpm seed
 * Jde spustit opakovaně, nic nezdvojí.
 *
 * Do package.json přidej:
 *   "seed": "payload run src/seed.ts"
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import vstup from './import/data/fiktivni-data.json'
import { importuj } from './import/importuj'
import { kodTridy } from './import/mapovani'
import { TEXTY_KOMPETENCI, VYCHOZI_DALSI_KROKY, VYCHOZI_PASMA } from './import/texty'
import type { VstupData } from './import/vstup'
import { KOMPETENCE_KLICE } from './lib/hra'

/** Demo účty. Všechno fiktivní, doména .test neexistuje. Heslo z proměnné DEMO_HESLO. */
const DEMO_UCTY = [
  { email: 'tym@demo.test', role: 'tym' as const },
  { email: 'ucitel.javorova@demo.test', role: 'ucitel' as const, skola: 'javorova', tridy: ['3.A', '4.B'] },
  { email: 'ucitel.ulesa@demo.test', role: 'ucitel' as const, skola: 'ulesa', tridy: ['2.C'] },
]

async function main() {
  const payload = await getPayload({ config })
  const heslo = process.env.DEMO_HESLO
  if (!heslo) throw new Error('Chybí DEMO_HESLO v .env')

  const PREPSAT_TEXTY = process.env.SEED_PREPSAT_TEXTY === 'true'
  const RESET_HESLA = process.env.SEED_RESET_HESLA === 'true'

  // 1) Školy, třídy, hráči a výsledky z fiktivních dat
  const souhrn = await importuj(payload, vstup as VstupData)
  payload.logger.info(`Import: ${souhrn.skoly} školy, ${souhrn.tridy} třídy, ${souhrn.hraci} hráčů`)

  // 2) Texty kompetencí
  for (const klic of KOMPETENCE_KLICE) {
    const t = TEXTY_KOMPETENCI[klic]
    const data = {
      klic,
      nazev: t.nazev,
      kratce: t.kratce,
      silnaStranka: t.silnaStranka,
      tip: t.tip,
      kroky: t.kroky.map((text) => ({ text })),
      odkazy: t.odkazy.map(([nazev, url]) => ({ nazev, url })),
      obor: t.obor,
      pozice: t.pozice.map((nazev) => ({ nazev })),
    }
    const nalez = await payload.find({ collection: 'kompetence', where: { klic: { equals: klic } }, limit: 1, overrideAccess: true })
    if (nalez.docs[0]) {
      if (PREPSAT_TEXTY) {
        await payload.update({ collection: 'kompetence', id: nalez.docs[0].id, data, overrideAccess: true })
      }
    } else {
      await payload.create({ collection: 'kompetence', data, overrideAccess: true })
    }
  }

  // 3) Global další kroky + jedna sada pásem
  const g = await payload.findGlobal({ slug: 'dalsi-kroky', overrideAccess: true })
  // Prázdný = ještě nikdo nic neuložil: žádné z textových polí nemá hodnotu.
  // (Nestačí kontrolovat jen první pole: bootcampOdkaz je ve výchozích datech prázdný,
  // takže by seed při každém spuštění přepsal texty upravené v administraci.)
  const ulozene = (g ?? {}) as unknown as Record<string, unknown>
  const jePrazdny = Object.keys(VYCHOZI_DALSI_KROKY).every((klic) => !ulozene[klic])
  if (PREPSAT_TEXTY || jePrazdny) {
    await payload.updateGlobal({
      slug: 'dalsi-kroky',
      data: { ...VYCHOZI_DALSI_KROKY, pasma: VYCHOZI_PASMA },
      overrideAccess: true,
    })
  }

  // 4) Demo účty (1 tým, 2 učitelé z různých škol)
  for (const ucet of DEMO_UCTY) {
    let skola: number | undefined
    let tridy: number[] = []
    if (ucet.role === 'ucitel') {
      const s = await payload.find({ collection: 'skoly', where: { kod: { equals: ucet.skola } }, limit: 1, overrideAccess: true })
      skola = s.docs[0]?.id
      const t = await payload.find({
        collection: 'tridy',
        where: { kod: { in: ucet.tridy.map((n) => kodTridy(ucet.skola, n)) } },
        overrideAccess: true,
      })
      tridy = t.docs.map((d) => d.id)
    }
    const data = { email: ucet.email, password: heslo, role: ucet.role, skola, tridy }
    const nalez = await payload.find({ collection: 'uzivatele', where: { email: { equals: ucet.email } }, limit: 1, overrideAccess: true })
    if (nalez.docs[0]) {
      const { password: _heslo, ...bezHesla } = data
      await payload.update({
        collection: 'uzivatele',
        id: nalez.docs[0].id,
        data: RESET_HESLA ? data : bezHesla,
        overrideAccess: true,
      })
    } else {
      await payload.create({ collection: 'uzivatele', data, overrideAccess: true })
    }
  }

  payload.logger.info('Seed hotový.')
  process.exit(0)
}

// `await` je nutné: `payload run` jinak skončí dřív, než seed doběhne.
try {
  await main()
} catch (e) {
  console.error(e)
  process.exit(1)
}
