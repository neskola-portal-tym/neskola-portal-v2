/**
 * src/access/pravidla.ts — hotová pravidla pro kolekce Payloadu.
 *
 * Každá funkce vrací:
 *   true            → smí vše
 *   false           → nesmí nic (server vrátí prázdno / 403)
 *   { where: ... }  → smí jen dokumenty, které odpovídají filtru
 *
 * Pozor: Local API (payload.find v kódu na serveru) tato pravidla ve výchozím
 * stavu PŘESKAKUJE. Kde jednáme za přihlášeného uživatele, vždy předávej
 * `overrideAccess: false` a `user`.
 */
import type { Access, FieldAccess } from 'payload'
import { jeTym, skolaUcitele, tridyUcitele, type Uzivatel } from './role'

const u = (user: unknown) => user as Uzivatel | null

/** Jen tým IT NeŠkoly. Použito pro hraci, vysledky a všechny zápisy. */
export const jenTym: Access = ({ req: { user } }) => jeTym(u(user))

/** Pro pole: jen tým. Např. token hráče. */
export const jenTymPole: FieldAccess = ({ req: { user } }) => jeTym(u(user))

/** Kdokoli, i nepřihlášený. Jen pro veřejné texty bez osobních údajů (kompetence). */
export const kdokoli: Access = () => true

/** Třídy: tým vše, učitel jen své třídy, ostatní nic. */
export const ctiTridy: Access = ({ req: { user } }) => {
  if (jeTym(u(user))) return true
  const moje = tridyUcitele(u(user))
  if (moje.length === 0) return false
  return { id: { in: moje } }
}

/** Školy: tým vše, učitel jen svou školu, ostatní nic. */
export const ctiSkoly: Access = ({ req: { user } }) => {
  if (jeTym(u(user))) return true
  const skola = skolaUcitele(u(user))
  if (!skola) return false
  return { id: { equals: skola } }
}

/** Účty: tým všechny, ostatní jen sebe. */
export const tymNeboSam: Access = ({ req: { user } }) => {
  const x = u(user)
  if (!x) return false
  if (jeTym(x)) return true
  return { id: { equals: x.id } }
}

/** Kdo smí do administrace /admin: jen tým. Učitel se tam nepřihlásí. */
export const adminJenTym = ({ req: { user } }: { req: { user: unknown } }): boolean => jeTym(u(user))
