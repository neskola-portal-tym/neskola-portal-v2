/**
 * /v/<token> — výsledek studenta. Bez hesla, na mobilu.
 * Neplatný token → 404. Do prohlížeče jde jen to, co vrátí nactiHraceDleTokenu().
 * Žádné pořadí ani percentil: jen skóre, srovnání s průměrem a silné stránky.
 *
 * Pořadí stránky:
 *   A) Hero (nadpis, velký kruh, další dovednosti, tlačítko)
 *   B) Upozornění pro ty, kdo hru nedohráli
 *   H) Jak si vedeš celkově (skóre proti průměru, bez pořadí)
 *   C) Tvoje silné stránky (2 karty)
 *   D) Tipy na tento týden (3 kroky)
 *   E) Zelená výzva: Zlepši se s IT NeŠkolou
 *   G) Podrobný přehled (pavučina, srovnání s průměrem, cesta hrou)
 *   F) Šedá výzva IT NeŠkoly: úplně dole
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { nactiDalsiKroky, nactiHraceDleTokenu, nactiKompetence, nactiPrumerVsech, pasmoSkore, pasmoUkolu } from '@/lib/data'
import { KOMPETENCE_KLICE, UKOLY_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { Pruhy } from '../../components/Pruhy'
import { Radar } from '../../components/Radar'
import { Simulace } from '../../components/Simulace'
import { Akce, type Krok } from '../../components/Akce'
import { Faq } from '../../components/Faq'
import { Kruh } from '../../components/Kruh'
import { Psani } from '../../components/Psani'
import { Znacka } from '../../components/Znacka'
import { ZvyrazniVetu } from '../../components/ZvyrazniVetu'
import { Odznaky } from '../../components/Odznaky'
import { odznakyHrace } from '@/lib/odznaky'
import { HRA_ODKAZ, DALSI_KOLO, PRAXE_FIRMY, ODKAZY_NESKOLA } from '@/lib/kontakt'

export const dynamic = 'force-dynamic'
// Token je tajný: nesmí odejít v hlavičce Referer na jiné weby a stránka se nemá indexovat.
export const metadata: Metadata = { referrer: 'no-referrer', robots: { index: false, follow: false } }

function datumCs(d: unknown): string | null {
  if (!d) return null
  const x = new Date(d as string)
  return Number.isNaN(x.getTime()) ? null : x.toLocaleDateString('cs-CZ')
}
function casCs(min: number | null): string | null {
  if (min === null || min === undefined) return null
  const hod = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return hod > 0 ? `${hod} h ${m} min` : `${m} min`
}

export default async function StudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ nahled?: string }>
}) {
  // ---------- Data ----------
  const { token } = await params
  const { nahled } = await searchParams
  const payload = await ziskejPayload()

  const h = await nactiHraceDleTokenu(payload, token)
  if (!h) notFound()

  const [K, kroky, prumer, user] = await Promise.all([
    nactiKompetence(payload),
    nactiDalsiKroky(payload),
    nactiPrumerVsech(payload),
    nahled ? aktualniUzivatel() : Promise.resolve(null),
  ])
  const simulace = DEMO_MODE && nahled === '1' && user?.role === 'tym'

  // Kompetence seřazené od nejsilnější, nejsilnější a nejslabší
  const maSkore = KOMPETENCE_KLICE.filter((k) => h.kompetence[k].skore !== null)
  const serazene = [...maSkore].sort((a, b) => (h.kompetence[b].skore ?? 0) - (h.kompetence[a].skore ?? 0))
  const top: KompetenceKlic | undefined = serazene[0]
  const kRozvoji: KompetenceKlic | undefined = serazene[serazene.length - 1]
  const hotovo = h.ukoly.flatMap((a) => a.ukoly).filter((u) => u.skore !== null).length
  const silneKlice = serazene.slice(0, 2)
  // Odkaz na IT NeŠkolu se ukáže jen tomu, kdo hru dohrál (nastavuje se v /admin → Další kroky)
  const bootcamp = h.dokonceno ? kroky.bootcampOdkaz : null

  // Celkové skóre proti průměru (jen čísla, žádné pořadí)
  const celkemSkore = h.celkem.skore
  const celkemPrumer = typeof prumer.celkem === 'number' ? Math.round(prumer.celkem) : null
  const rozdil = celkemSkore !== null && celkemPrumer !== null ? celkemSkore - celkemPrumer : null
  const pasmoCelkem = pasmoSkore(celkemSkore, kroky.pasma)
  // Odznaky: hranice = nejvyšší pásmo z administrace (výchozí 85 %)
  const hraniceOdznaku = kroky.pasma.length ? Math.max(...kroky.pasma.map((p) => p.odSkore)) : 85
  const odznaky = odznakyHrace({ kompetence: h.kompetence, dokonceno: h.dokonceno, hranice: hraniceOdznaku })
  const registrace = datumCs(h.datumRegistrace)
  const dohrano = datumCs(h.datumDohrani)
  const cas = casCs(h.casHraniMin)

  // 3 konkrétní kroky: dva na silné stránce, jeden na tom, kde má prostor růst
  const akce: Krok[] = []
  if (h.dokonceno && top) {
    const silne = (K[top]?.kroky ?? []).map((x) => x.text)
    const rust = kRozvoji && kRozvoji !== top ? (K[kRozvoji]?.kroky ?? []).map((x) => x.text) : []
    if (silne[0]) akce.push({ text: silne[0], stitek: `Stav na tom, co ti jde · ${K[top]?.nazev}` })
    if (rust[0]) akce.push({ text: rust[0], stitek: `Posuň se dál · ${K[kRozvoji!]?.nazev}` })
    if (silne[1]) akce.push({ text: silne[1], stitek: `Stav na tom, co ti jde · ${K[top]?.nazev}` })
  }

  return (
    <div className="stack" style={{ maxWidth: 760, marginInline: 'auto' }}>
      {/* Odkaz zpět: jen když tým otevře náhled „Zobrazit hráče“ */}
      {simulace && <Simulace kdo={`student ${h.prezdivka}`} />}

      {/* ===== B) NEDOHRÁNO: upozornění úplně nahoře, aby bylo hned vidět ===== */}
      {!h.dokonceno && (
        <aside className="nedohrano" role="status">
          <span className="nedohrano-ikona" aria-hidden="true">!</span>
          <div>
            <h2>Hru jsi ještě nedohrál(a)</h2>
            <p>{kroky.textNedohrano}</p>
          </div>
        </aside>
      )}

      {/* ===== A) HERO ===== */}
      <section className="hero-sekce">
        <Znacka text="tvoje_mapa" />
        <div className="hero">
          {/* A1) Nadpis a úvodní věta */}
          <div className="hero-text">
            {h.dokonceno && top ? (
              <h1>
                <Psani text={`Ahoj, ${h.prezdivka}! Tvoje silná stránka je `} hl={K[top]?.nazev.toLowerCase()} konec="." />
              </h1>
            ) : (
              <h1>
                <Psani text={`Ahoj, ${h.prezdivka}! Máš hotovo ${hotovo} z ${UKOLY_KLICE.length} úkolů.`} />
              </h1>
            )}
            <p className="lead">
              Tohle je mapa tvých <strong className="vez">silných stránek</strong>, ne známka. Čím víc procent v kruhu, tím líp ti to jde.
            </p>
            <p className="small muted" style={{ margin: '12px 0 0' }}>Odkaz je <strong>jen tvůj</strong>, nikomu ho nepřeposílej.</p>
          </div>
          
          {/* A2) Velký kruh = nejsilnější stránka */}
          {top && (
            <div className="hero-bub">
              <Kruh hodnota={h.kompetence[top].skore} velikost="xl" popisek={K[top]?.kratce ?? top} />
            </div>
          )}
        </div>
        
     {/* A4) Hlavní tlačítko: vede na IT NeŠkolu, nebo (bez odkazu / nedohráno) na výzvu níže */}
            <div className="hero-cta">
              <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: 0 }}>
                {bootcamp ? (
                  <a className="btn big" href={bootcamp} target="_blank" rel="noopener noreferrer">
                    Nevíš, co dál?
                  </a>
                ) : h.dokonceno ? (
                  <a className="btn big" href="#co-dal">
                    Nevíš, co dál?
                  </a>
                ) : HRA_ODKAZ ? (
                  <a className="btn big" href={HRA_ODKAZ} target="_blank" rel="noopener noreferrer">
                    Dohraj hru
                  </a>
                ) : (
                  <a className="btn big" href="#faq">
                    Jak hru dohrát?
                  </a>
                )}
              
                {akce.length > 0 && (
                  <a className="btn ghost big" href="#akce-nadpis">
                    Tipy na tento týden
                  </a>
                )}
              </p>
            </div>
        
        {/* A3) Další dovednosti: menší kruhy pod úvodem */}
        {serazene.length > 1 && (
          <>
            <h2 className="dalsi-nadpis">Další dovednosti</h2>

            
            

            <ul className="dalsi" aria-label="Tvoje další kompetence">
              {serazene.slice(1).map((k, i) => {
                const s = h.kompetence[k].skore ?? 0
                return (
                  <li key={k} style={{ animationDelay: `${i * 0.08}s` }}>
                    <Kruh hodnota={s} velikost="m" />
                    <strong>{K[k]?.nazev}</strong>
                  </li>
                )
              })}
            </ul>
          </>
        )}

       
      </section>

      {/* ===== H) JAK SI VEDEŠ CELKOVĚ: skóre proti průměru, bez pořadí ===== */}
      {h.dokonceno && celkemSkore !== null && (
        <section className="card cista">
          <h2>Jak si vedeš celkově</h2>
          <div className="celkem-hlava">
            <span className="celkem-cislo">{celkemSkore} %</span>
            <div>
              {pasmoCelkem && <span className={`pill ${pasmoCelkem.barva}`}>{pasmoCelkem.nazev}</span>}
              <p style={{ margin: '6px 0 0' }}>
                Tvoje celkové skóre.
                {celkemPrumer !== null && rozdil !== null && (
                  <>
                    {' '}Průměr všech hráčů je {celkemPrumer} %,{' '}
                    {rozdil === 0 ? 'jsi přesně na něm.' : `jsi o ${Math.abs(rozdil)} procentních bodů ${rozdil > 0 ? 'nad ním' : 'pod ním'}.`}
                  </>
                )}
              </p>
            </div>
          </div>
          <div style={{ position: 'relative', height: 12, background: 'light-dark(#e3e5df,#3a3a3a)', borderRadius: 6, margin: '30px 0 6px' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${celkemSkore}%`, background: 'var(--brand)', borderRadius: 6 }} />
            {celkemPrumer !== null && (
              <div title="průměr" style={{ position: 'absolute', left: `${celkemPrumer}%`, top: -6, bottom: -6, width: 2, background: 'var(--ink)' }}>
                <span className="small muted" style={{ position: 'absolute', top: -22, left: -16, whiteSpace: 'nowrap' }}>průměr</span>
              </div>
            )}
          </div>
          <div className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>0 %</span>
            <span>50 %</span>
            <span>100 %</span>
          </div>
          {(registrace || dohrano || cas) && (
            <ul className="celkem-meta" aria-label="Údaje o hře">
              {registrace && <li>Registrace <b>{registrace}</b></li>}
              {dohrano && <li>Dohráno <b>{dohrano}</b></li>}
              {cas && <li>Čistý čas hraní <b>{cas}</b></li>}
            </ul>
          )}
          <p className="muted small" style={{ margin: '10px 0 0' }}>Ukazujeme jen tvé skóre a průměr. Výsledky ostatních nikdo nevidí.</p>
        </section>
      )}

      {/* ===== O) ODZNAKY: za vlastní výsledek, nikdy za pořadí ===== */}
      {h.dokonceno && <Odznaky odznaky={odznaky} hranice={hraniceOdznaku} bootcampOdkaz={kroky.bootcampOdkaz} />}

      {/* ===== C) TVOJE SILNÉ STRÁNKY: dvě karty (popis, obor, pozice) ===== */}
      {h.dokonceno && silneKlice.length > 0 && (
        <section>
          <h2>Tvoje silné stránky</h2>
          <div className="grid g2 silne-mrizka">
            {silneKlice.map((k) => (
              <div className="tipbox silna" key={k}>
                <div className="silna-hlava">
                  <Kruh hodnota={h.kompetence[k].skore} velikost="s" />
                  <div>
                  {!(K[k]?.silnaStranka ?? '').toLowerCase().includes((K[k]?.nazev ?? '').toLowerCase()) && <p className="silna-nazev">{K[k]?.nazev}</p>}
                  <p className="silna-veta">
                    <ZvyrazniVetu text={K[k]?.silnaStranka ?? ''} />
                  </p>
                  </div>
                </div>
                <div className="uplatneni">
                  <p className="dov-label">Kde se uplatníš</p>
                  {K[k]?.obor && (
                    <p className="uplat-obor">
                      Obor <strong>{K[k]?.obor}</strong>
                    </p>
                  )}
                  {(K[k]?.pozice ?? []).length > 0 && (
                    <>
                      <p className="small muted" style={{ margin: '8px 0 4px' }}>Práce, které tě můžou bavit:</p>
                      <div className="chips" aria-label="Práce, které tě můžou bavit">
                        {(K[k]?.pozice ?? []).map((p) => (
                          <span className="chip" key={p.nazev}>
                            {p.nazev}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                  {K[k]?.kroky?.[0]?.text && (
                    <p className="uplat-hned">
                      <span className="dov-label">Zkus už teď</span>
                      {K[k]?.kroky?.[0]?.text}
                    </p>
                  )}
                  {(
                    <p className="small" style={{ margin: '8px 0 0' }}>
                      Víc se dozvíš:{' '}
                      {[
                        ...(K[k]?.odkazy ?? []).filter((o) => !/itneskola\.cz/.test(o.url)),
                        ...ODKAZY_NESKOLA,
                      ].map((o, i) => (
                        <span key={o.url}>
                          {i > 0 && ', '}
                          <a href={o.url} target="_blank" rel="noopener noreferrer">
                            {o.nazev}
                          </a>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== D) TIPY NA TENTO TÝDEN: 3 kroky k odškrtnutí ===== */}
      {akce.length > 0 && top && <Akce kroky={akce} klic={`neskola-kroky-${top}`} odkazDal="#co-dal" />}

      {/* ===== E) ZELENÁ VÝZVA: jak se zlepšit + tlačítko na IT NeŠkolu ===== */}
      {h.dokonceno && kRozvoji && kRozvoji !== top && K[kRozvoji] && (
        <aside className="tipbox rohy">
          <h3>Jak se zlepšit: {K[kRozvoji].nazev.toLowerCase()}</h3>
          <p>
            <ZvyrazniVetu text={K[kRozvoji].tip ?? ''} />
          </p>
          {(K[kRozvoji].kroky ?? []).length > 0 && (
            <ol className="kroky-cisla">
              {(K[kRozvoji].kroky ?? []).slice(0, 3).map((x, i) => (
                <li key={i}>
                  <span>
                    <ZvyrazniVetu text={x.text} />
                  </span>
                </li>
              ))}
            </ol>
          )}
          {kroky.bootcampOdkaz && (
            <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: 0 }}>
              <a className="btn" href={kroky.bootcampOdkaz} target="_blank" rel="noopener noreferrer">
                Zlepši se s IT NeŠkolou
              </a>
            </p>
          )}
        </aside>
      )}

      {/* ===== G) PODROBNÝ PŘEHLED ===== */}

      {/* G1) Pavučina: tvůj profil proti průměru */}
      {maSkore.length > 2 && (
        <section className="card cista">
          <h2>Tvůj profil</h2>
          <p className="muted small">Zelená plocha jsi ty, čárkovaná čára je průměr všech hráčů.</p>
          <Radar
            popis="Paprskový graf tvých kompetencí"
            popisky={Object.fromEntries(KOMPETENCE_KLICE.map((k) => [k, K[k]?.nazev ?? k])) as Record<KompetenceKlic, string>}
            rady={[
              { trida: 'prumer', hodnoty: prumer.kompetence },
              { trida: 'ja', hodnoty: Object.fromEntries(KOMPETENCE_KLICE.map((k) => [k, h.kompetence[k].skore])) as Record<KompetenceKlic, number | null> },
            ]}
          />
          <div className="legend">
            <span><i className="me" />tvůj výsledek</span>
            <span><i className="av" />průměr všech hráčů</span>
          </div>
        </section>
      )}

      {/* G2) Srovnání s průměrem po kompetencích (pruhy) */}
      {maSkore.length > 0 && (
        <section className="card cista">
          <h2>Jak jsi na tom proti průměru</h2>
          <p className="muted small">Čárka ukazuje průměr všech hráčů, kteří hru dohráli.</p>
          <Pruhy
            pasma={kroky.pasma}
            legendaJa="Ty"
            legendaPrumer="Průměr všech hráčů"
            radky={KOMPETENCE_KLICE.map((k) => ({ label: K[k]?.nazev ?? k, v: h.kompetence[k].skore, avg: prumer.kompetence[k] }))}
          />
        </section>
      )}

      {/* G3) Cesta hrou: výsledky po úkolech */}
      <section className="card tonovana">
        <h2>Tvoje cesta hrou</h2>
        <div className="journey">
          {h.ukoly.map((akt) => (
            <div className="act" key={akt.nazev}>
              <div className="actname">{akt.nazev}</div>
              <div className="nodes">
                {akt.ukoly.map((u) => {
                  const p = pasmoUkolu(u.skore)
                  return (
                    <div className={`node ${p ? p.c : 'lock'}`} key={u.klic}>
                      <div className="dot">{u.skore !== null ? `${u.skore}%` : '?'}</div>
                      <div className="nn">{u.nazev}</div>
                      <div className="small muted" style={{ fontSize: 11.5 }}>{p ? p.t : 'čeká na tebe'}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== E2) CO TĚ ČEKÁ DÁL: bootcamp, druhé kolo hry, praxe ve firmách ===== */}
      {h.dokonceno && (
        <section className="dal-cesta" aria-labelledby="dal-nadpis">
          <h2 id="dal-nadpis">Co tě čeká dál</h2>
          <ol className="dal-kroky">
            <li>
              <span className="dal-cislo">1</span>
              <h3>Bootcamp IT NeŠkoly</h3>
              <p>Vyzkoušíš si IT naživo, bez známek a testů.</p>
            </li>
            <li>
              <span className="dal-cislo">2</span>
              <h3>Druhé kolo hry{DALSI_KOLO.termin ? ` (${DALSI_KOLO.termin})` : ''}</h3>
              <p>{DALSI_KOLO.popis}</p>
            </li>
            <li>
              <span className="dal-cislo">3</span>
              <h3>Praxe ve firmách</h3>
              <p>
                {PRAXE_FIRMY.popis}
                {PRAXE_FIRMY.odkaz && (
                  <>
                    {' '}
                    <a href={PRAXE_FIRMY.odkaz} target="_blank" rel="noopener noreferrer">
                      Které firmy?
                    </a>
                  </>
                )}
              </p>
            </li>
          </ol>
        </section>
      )}

      {/* ===== F) ŠEDÁ VÝZVA IT NEŠKOLY: tmavý blok, úplně dole, odkaz z /admin → Další kroky ===== */}
      {h.dokonceno ? (
        <section className="cta" id="co-dal">
          <h2>Baví tě to? Udělej další krok</h2>
          <p>{kroky.textDohrano}</p>
          <ol className="cta-kroky">
            <li>Projdi si, co se na IT NeŠkole učí.</li>
            <li>Přihlas se na bootcamp a vyzkoušej si to naživo.</li>
            <li>Vezmi s sebou svůj výsledek: ukaž, v čem jsi dobrý/á.</li>
          </ol>
          {kroky.bootcampOdkaz ? (
            <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', margin: 0 }}>
              <a className="btn light big" href={kroky.bootcampOdkaz} target="_blank" rel="noopener noreferrer">
                Chci na bootcamp IT NeŠkoly
              </a>
            </p>
          ) : null}
        </section>
      ) : HRA_ODKAZ ? (
        <section className="cta" id="co-dal">
          <h2>Zbývá už jen dohrát hru</h2>
          <p>Po dohrání se tady doplní všechny tvoje silné stránky, tipy i odznaky.</p>
          <p style={{ margin: 0 }}>
            <a className="btn light big" href={HRA_ODKAZ} target="_blank" rel="noopener noreferrer">
              Dohrát hru
            </a>
          </p>
        </section>
      ) : null}

      <Faq
        polozky={[
          { otazka: 'Co znamenají procenta a pásma?', odpoved: 'Skóre je od 0 do 100 %. Pásmo (třeba „Silná stránka“) je jen pojmenování, kde se výsledek nachází. Není to známka a není to pořadí.' },
          { otazka: 'Vidí můj výsledek ještě někdo?', odpoved: 'Ty ho vidíš přes svůj osobní odkaz. Učitel vidí jen souhrn celé třídy, nikdy ne tvé jméno ani tvůj výsledek. Proto odkaz nikomu nepřeposílej.' },
          { otazka: 'Odkaz mi nefunguje nebo jsem ho ztratil/a.', odpoved: <>Napiš týmu IT NeŠkoly přes <a href="#kontakt">kontakt v patičce</a>. Vydáme ti nový odkaz.</> },
          { otazka: 'Můžu hru dohrát, když jsem skončil/a v půlce?', odpoved: 'Ano. Dohraj ji přes odkaz na hru, který jsi dostal/a od školy. Po dohrání se tvůj výsledek doplní. Kdyby to nešlo, napiš nám přes kontakt v patičce.' },
          { otazka: 'Co dál, když mě to bavilo?', odpoved: 'Podívej se na IT NeŠkolu. Dole na stránce je tlačítko, které tě tam dovede, a tipy na tento týden najdeš výše.' },
        ]}
      />
    </div>
  )
}
