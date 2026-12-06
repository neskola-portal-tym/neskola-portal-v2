/**
 * src/lib/server.ts — pomocníci pro stránky (běží jen na serveru).
 */
import config from '@payload-config'
import { headers as nactiHlavicky } from 'next/headers'
import { getPayload } from 'payload'
import type { Uzivatele } from '../payload-types'

/** Demo režim: štítek SIMULACE, náhled „Zobrazit jako“ a demo účty na úvodní stránce. */
export const DEMO_MODE = process.env.DEMO_MODE === 'true'

export const ziskejPayload = () => getPayload({ config })

/** Přihlášený uživatel (učitel nebo tým) podle cookie, jinak null. */
export async function aktualniUzivatel(): Promise<Uzivatele | null> {
  const payload = await ziskejPayload()
  const { user } = await payload.auth({ headers: await nactiHlavicky() })
  return (user as Uzivatele | null) ?? null
}
