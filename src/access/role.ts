/**
 * src/access/role.ts — kdo je kdo.
 *
 * Náhrada za role.js z v1. Rozdíl: v1 běžel v prohlížeči, takže si ho kdokoli
 * mohl obejít. Tady se pravidla vyhodnocují na serveru, ještě než data odejdou.
 *
 * Role v systému:
 *   - 'tym'    → tým IT NeŠkoly, vidí vše a smí do /admin
 *   - 'ucitel' → vidí jen souhrny svých tříd, do /admin nesmí
 *   - student  → nemá účet ani heslo; pozná se jen podle tokenu v odkazu /v/<token>
 */

export type Role = 'tym' | 'ucitel'

/** Tvar přihlášeného uživatele, jak ho Payload předává do access funkcí. */
export type Uzivatel = {
  id: number | string
  collection?: string
  role?: Role | null
  skola?: number | string | { id: number | string } | null
  tridy?: Array<number | string | { id: number | string }> | null
}

/** Z relace (číslo, nebo celý načtený dokument) udělá jen ID. */
export const idZRelace = (v: unknown): string | null => {
  if (v === null || v === undefined) return null
  if (typeof v === 'object' && 'id' in (v as object)) return String((v as { id: unknown }).id)
  return String(v)
}

export const jeTym = (user: Uzivatel | null | undefined): boolean => user?.role === 'tym'

export const jeUcitel = (user: Uzivatel | null | undefined): boolean => user?.role === 'ucitel'

/** ID tříd, které učitel učí (prázdné pole pro kohokoli jiného). */
export const tridyUcitele = (user: Uzivatel | null | undefined): string[] =>
  jeUcitel(user) ? (user?.tridy ?? []).map(idZRelace).filter((x): x is string => !!x) : []

/** Učí tenhle učitel danou třídu? */
export const uciTridu = (user: Uzivatel | null | undefined, tridaId: number | string): boolean =>
  tridyUcitele(user).includes(String(tridaId))

/** Škola učitele (nebo null). */
export const skolaUcitele = (user: Uzivatel | null | undefined): string | null =>
  jeUcitel(user) ? idZRelace(user?.skola) : null
