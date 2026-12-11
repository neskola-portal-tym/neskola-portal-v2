/**
 * /v/<token> — výsledek studenta. Bez hesla, na mobilu.
 * Neplatný token → 404. Do prohlížeče jde jen to, co vrátí nactiHraceDleTokenu().
 * Žádné pořadí ani percentil: jen skóre, srovnání s průměrem a silné stránky.
 */
import { bublinaStyl } from '../../components/bublina'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { nactiDalsiKroky, nactiHraceDleTokenu, nactiKompetence, nactiPrumerVsech, pasmoUkolu } from '@/lib/data'
import { KOMPETENCE_KLICE, UKOLY_KLICE, type KompetenceKlic } from '@/lib/hra'
import { aktualniUzivatel, DEMO_MODE, ziskejPayload } from '@/lib/server'
import { Pruhy } from '../../components/Pruhy'
import { Radar } from '../../components/Radar'
import { Simulace } from '../../components/Simulace'
import { Akce, type Krok } from '../../components/Akce'

export const dynamic = 'force-dynamic'
// Token je tajný: nesmí odejít v hlavičce Referer na jiné weby a stránka se nemá indexovat.
export const metadata: Metadata = { referrer: 'no-referrer', robots: { index: false, follow: false } }

export default async function StudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ nahled?: string }>
}) {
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

  const maSkore = KOMPETENCE_KLICE.filter((k) => h.kompetence[k].skore !== null)
  const serazene = [...maSkore].sort((a, b) => (h.kompetence[b].skore ?? 0) - (h.kompetence[a].skore ?? 0))
  const top: KompetenceKlic | undefined = serazene[0]
  const kRozvoji: KompetenceKlic | undefined = serazene[serazene.length - 1]
  const hotovo = h.ukoly.flatMap((a) => a.ukoly).filter((u) => u.skore !== null).length

  const max = Math.max(1, ...maSkore.map((k) => h.kompetence[k].skore ?? 0))

  // 3 konkrétní kroky: dva na silné stránce, jeden na tom, kde má prostor růst
  const akce: Krok[] = []
  if (h.dokonceno && top) {
    const silne = (K[top]?.kroky ?? []).map((x) => x.text)
    const rust = kRozvoji && kRozvoji !== top ? (K[kRozvoji]?.kroky ?? []).map((x) => x.text) : []
    if (silne[0]) akce.push({ text: silne[0], stitek: `Stav na tom, co ti jde · ${K[top]?.nazev}` })
    if (rust[0]) akce.push({ text: rust[0], stitek: `Posuň se dál · ${K[kRozvoji!]?.nazev}` })
    if (silne[1]) akce.push({ text: silne[1], stitek: `Stav na tom, co ti jde · ${K[top]?.nazev}` })
  }
  const pozice = top ? (K[top]?.pozice ?? []).map((p) => p.nazev) : []

  return (
    <div className="stack" style={{ maxWidth: 760, marginInline: 'auto' }}>
      {simulace && <Simulace kdo={`student ${h.prezdivka}`} />}

     {/* 1) Výsledek */}
    
      <section>
        <div className="bar" />
        <div className="hero">
          <div className="hero-text">
            {h.dokonceno && top ? (
              <h1>
                Ahoj, {h.prezdivka}! Tvoje silná stránka je <span className="hl">{K[top]?.nazev.toLowerCase()}</span>.
              </h1>
            ) : (
              <h1>
                Ahoj, {h.prezdivka}! Máš hotovo {hotovo} z {UKOLY_KLICE.length} úkolů.
              </h1>
            )}
            <p className="lead">Tohle je mapa tvých silných stránek, ne známka. Čím větší bublina, tím víc ti to jde.</p>
          </div>
          {top && (
            <div className="hero-bub">
              <div
                className={bublinaStyl(h.kompetence[top].skore ?? 0).className}
                style={{ ...bublinaStyl(h.kompetence[top].skore ?? 0).vars, ['--s' as string]: 'clamp(150px, 38vw, 210px)' }}
              >
                <span>
                  <b>{h.kompetence[top].skore} %</b>
                  {K[top]?.kratce ?? top}
                </span>
              </div>
            </div>
          )}
        </div>
        {serazene.length > 1 && (
          <>
            <h2 className="dalsi-nadpis">Další dovednosti</h2>
            <div className="bubbles bubbles-rest" aria-label="Tvoje další kompetence jako bubliny">
              {serazene.slice(1).map((k, i) => (
                <div key={k} className={bublinaStyl(h.kompetence[k].skore ?? 0).className} style={{ ...bublinaStyl(h.kompetence[k].skore ?? 0).vars, ['--s' as string]: '104px', animationDelay: `${i * 0.08}s` }}>
                  <span>
                    <b>{h.kompetence[k].skore} %</b>
                    {K[k]?.kratce ?? k}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
        {akce.length > 0 && (
          <p className="hero-cta">
            <a className="btn big" href="#akce-nadpis">
              Nevíš, co dál?
            </a>
          </p>
        )}
      </section>


            {h.dokonceno && kroky.bootcampOdkaz && (
        <aside className="tipbox rohy" aria-label="Nabídka bootcampu">
          <h3>Baví tě, co ti jde?</h3>
          <p style={{ margin: '0 0 10px' }}>Na bootcampu IT NeŠkoly si to můžeš vyzkoušet naživo.</p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: 0 }}>
            <a className="btn" href={kroky.bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Zjistit víc o bootcampu
            </a>
            {DEMO_MODE && <span className="tag">SIMULACE</span>}
          </p>
        </aside>
      )}
      
      {akce.length > 0 && top && <Akce kroky={akce} klic={`neskola-kroky-${top}`} odkazDal="#co-dal" />}

            {h.dokonceno && kRozvoji && kRozvoji !== top && K[kRozvoji] && (
        <aside className="tipbox rohy" aria-label="Nabídka bootcampu">
          <h3>Posuň se dál: {K[kRozvoji].nazev}</h3>
          <p>{K[kRozvoji].tip}</p>
          {kroky.bootcampOdkaz && (
            <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: '0 0 12px' }}>
              <a className="btn" href={kroky.bootcampOdkaz} target="_blank" rel="noopener noreferrer">
                Zlepši se s IT NeŠkolou
              </a>
              {DEMO_MODE && <span className="tag">SIMULACE</span>}
            </p>
          )}
          {(K[kRozvoji].odkazy ?? []).length > 0 && (
            <div className="links">
              {(K[kRozvoji].odkazy ?? []).map((o) => (
                <a className="lnk" key={o.url} href={o.url} target="_blank" rel="noopener noreferrer">
                  {o.nazev}
                </a>
              ))}
            </div>
          )}
        </aside>
      )}
      
            {!h.dokonceno && (
        <div className="tipbox warm">
          <h3>Hru jsi ještě nedohrál(a)</h3>
          <p style={{ margin: 0 }}>{kroky.textNedohrano}</p>
        </div>
      )}

      {maSkore.length > 2 && (
        <section className="card">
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

      {/* 2) Srovnání s průměrem */}
      {maSkore.length > 0 && (
        <section className="card">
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

      {/* 3) Vysvětlení kompetencí */}
      {top && K[top] && (
        <section>
          <div className="tipbox">
            <h3>Tvoje silná stránka: {K[top].nazev}</h3>
            <p>{K[top].silnaStranka}</p>
            {K[top].obor && (
              <p className="small" style={{ margin: 0 }}>
                Hodí se třeba v oboru <strong>{K[top].obor}</strong>.
              </p>
            )}
            {pozice.length > 0 && (
              <div className="chips" aria-label="Práce, které tě můžou bavit">
                {pozice.map((p) => (
                  <span className="chip" key={p}>
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>

        </section>
      )}

      <section className="card">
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

      {/* 4) Další krok */}
      <section className="cta" id="co-dal">
        <h2>{h.dokonceno ? 'Baví tě to? Udělej další krok' : 'Dohraj hru a uvidíš celý obrázek'}</h2>
        <p>{h.dokonceno ? kroky.textDohrano : kroky.textNedohrano}</p>
        {h.dokonceno && (
          <ol className="cta-kroky">
            <li>Projdi si, co se na IT NeŠkole učí.</li>
            <li>Přihlas se na bootcamp a vyzkoušej si to naživo.</li>
            <li>Vezmi s sebou svůj výsledek: ukaž, v čem jsi dobrý/á.</li>
          </ol>
        )}
        {kroky.bootcampOdkaz ? (
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', margin: 0 }}>
            <a className="btn light big" href={kroky.bootcampOdkaz} target="_blank" rel="noopener noreferrer">
              Chci na bootcamp IT NeŠkoly
            </a>
            {DEMO_MODE && <span className="tag">SIMULACE</span>}
          </p>
        ) : (
          DEMO_MODE && (
            <p className="small" style={{ margin: 0 }}>
              <span className="tag">SIMULACE</span> Tlačítko „Chci na bootcamp“ se ukáže, až tým doplní odkaz v /admin → Další kroky.
            </p>
          )
        )}
      </section>
    </div>
  )
}
