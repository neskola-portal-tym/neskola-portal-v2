/**
 * Kontakt na IT NeŠkolu pro úvodní stránku.
 * Prázdná hodnota = daný údaj se na stránce neukáže.
 * Piš sem jen veřejný kontakt organizace, nikdy soukromé e-maily lidí.
 */
export const KONTAKT = {
  email: 'info@itneskola.cz',
  telefon: '',
  web: 'https://itneskola.cz/',
}

/**
 * Odkazy na IT NeŠkolu, které student vidí u každé silné stránky v „Víc se dozvíš“.
 * Ukážou se vždy, i když je tým v administraci nevyplní.
 */
export const ODKAZY_NESKOLA: Array<{ nazev: string; url: string }> = [
  { nazev: 'IT NeŠkola: co se u nás naučíš', url: 'https://www.itneskola.cz/dokumenty/kurikulum.pdf' },
  { nazev: 'IT NeŠkola: jak se přidat', url: 'https://www.itneskola.cz/pridej-se' },
]

/**
 * Odkaz na náborovou hru, který učitel pošle třídě jako připomenutí.
 * Prázdná hodnota = ve zprávě pro třídu se odkaz neukáže (učitel si ho doplní sám).
 */
export const HRA_ODKAZ = 'https://play.engu.cz/?auto=mm_nav%7Ctarget%3Dlesson_play%7CassetGuid%3D4693g5m7U%7Cmode%3Dshowcase&lang=en'

/**
 * Další kroky, se kterými portál počítá (zobrazí se studentům a učitelům).
 * Termín nebo odkaz nech prázdný, dokud není známý: text se ukáže bez něj.
 */
export const DALSI_KOLO = {
  termin: '', // např. 'jaro 2027'
  popis: 'Za pár měsíců přijde druhé kolo hry. Porovnáme ho s prvním a uvidíš, v čem ses zlepšil(a).',
}
export const PRAXE_FIRMY = {
  odkaz: '', // stránka s partnerskými firmami, až bude
  popis: 'Na bootcampu pracuješ na projektech pro skutečné firmy. Partnerů postupně přibývá.',
}
