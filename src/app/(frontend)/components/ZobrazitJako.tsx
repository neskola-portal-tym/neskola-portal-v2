/**
 * Nabídka „Zobrazit jako“ v horní navigaci týmu (jen v demo režimu).
 * Otevře se při najetí myší nebo klepnutí. Učitele nabízí rovnou, studenta vybíráte v kartě Hráči.
 */
export function ZobrazitJako({ ucitele }: { ucitele: Array<{ id: number | string; email: string; skola?: string }> }) {
  return (
    <div className="nav-menu" tabIndex={0}>
      <button type="button" aria-haspopup="true">
        Zobrazit jako ▾
      </button>
      <div className="nav-menu-list">
        <p className="nav-menu-nadpis">Učitel</p>
        {ucitele.map((u) => (
          <a key={u.id} href={`/tym/jako-ucitel/${u.id}`}>
            {u.email}
            {u.skola ? <span className="small muted"> · {u.skola}</span> : null}
          </a>
        ))}
        <p className="nav-menu-nadpis">Student</p>
        <a href="/tym#hraci">Vybrat hráče v kartě Hráči</a>
      </div>
    </div>
  )
}
