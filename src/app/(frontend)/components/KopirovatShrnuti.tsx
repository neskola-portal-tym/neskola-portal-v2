'use client'

import { useState } from 'react'

/** Tlačítko „Zkopírovat shrnutí“: hráč si zkopíruje své odznaky a vloží je třeba do přihlášky. */
export function KopirovatShrnuti({ text }: { text: string }) {
  const [hotovo, setHotovo] = useState(false)
  async function zkopirovat() {
    try {
      await navigator.clipboard.writeText(text)
      setHotovo(true)
      setTimeout(() => setHotovo(false), 2500)
    } catch {
      // schránka nemusí být dostupná, nic se neděje
    }
  }
  return (
    <button type="button" className="btn ghost" onClick={zkopirovat}>
      {hotovo ? 'Zkopírováno' : 'Zkopírovat shrnutí'}
    </button>
  )
}
