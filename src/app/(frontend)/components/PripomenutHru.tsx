'use client'

/**
 * Zpráva pro celou třídu: učitel si ji zkopíruje a pošle žákům (nástěnka, chat, e-mail).
 * Nezná jména ani to, kdo nedohrál. Připomínáme celé třídě, soukromí zůstává zachované.
 */
import { useState } from 'react'

export function PripomenutHru({ odkaz }: { odkaz: string }) {
  const [text, setText] = useState(
    `Ahoj! Dohraj prosím náborovou hru IT NeŠkoly${odkaz ? `: ${odkaz}` : ''}\nPo dohrání ti přijde e-mail s osobním odkazem na tvůj výsledek. Je jen tvůj, není to známka ani pořadí.`,
  )
  const [hotovo, setHotovo] = useState(false)

  async function zkopirovat() {
    try {
      await navigator.clipboard.writeText(text)
      setHotovo(true)
      setTimeout(() => setHotovo(false), 2500)
    } catch {
      // schránka nemusí být dostupná: text zůstává označitelný v poli
    }
  }

  return (
    <div className="zprava">
      <label htmlFor="pripomenuti">Hotová zpráva pro celou třídu</label>
      <p className="small muted">Můžete ji upravit. Pošlete ji třeba na nástěnku, do chatu nebo e-mailem.</p>
      <textarea id="pripomenuti" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <p className="zprava-akce">
        <button type="button" className="btn" onClick={zkopirovat}>
          {hotovo ? 'Zkopírováno ✓' : 'Zkopírovat zprávu'}
        </button>
      </p>
    </div>
  )
}
