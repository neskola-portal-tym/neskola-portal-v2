import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { globaly, kolekce } from './collections'
import { souhrnSkolyEndpoint, souhrnTridyEndpoint } from './endpoints/souhrny'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/*
 * Databáze Neon (Postgres) přes node-postgres (pg), jak doporučuje Neon pro Vercel i Railway.
 * - DATABASE_URL: pooled adresa (host s "-pooler") pro běh aplikace.
 * - DATABASE_URL_UNPOOLED: přímá adresa (bez "-pooler") pro migrace. Když chybí, použije se DATABASE_URL.
 */
const jeMigrace = process.argv.some((a) => a.startsWith('migrate'))
const connectionString =
  (jeMigrace && process.env.DATABASE_URL_UNPOOLED) || process.env.DATABASE_URL || ''

export default buildConfig({
  admin: {
    user: 'uzivatele',
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: kolekce,
  globals: globaly,
  endpoints: [souhrnTridyEndpoint, souhrnSkolyEndpoint],
  // GraphQL nepoužíváme, proto je vypnuté (zadání: „Nepoužíváš-li GraphQL, vypni ho“).
  graphQL: { disable: true },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString,
    },
    // Ve vývoji se tabulky upraví samy, v produkci jen přes migrace (src/migrations).
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [],
})
