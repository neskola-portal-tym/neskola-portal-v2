'use client'

import { useState } from 'react'

export function KopirovatOdkaz({ odkaz }: { odkaz: string }) {
  const [stav, setStav] = useState<'idle' | 'zkopirovano' | 'chyba'>('idle')

  async function kopiruj() {
    try {
      const uplnyOdkaz = odkaz.startsWith('http') ? odkaz : `${window.location.origin}${odkaz}`
      await navigator.clipboard.writeText(uplnyOdkaz)
      setStav('zkopirovano')
      window.setTimeout(() => setStav('idle'), 2000)
    } catch {
      setStav('chyba')
    }
  }

  return (
    <button
      type="button"
      className="btn ghost"
      onClick={kopiruj}
      style={{ margin: 0 }}
      aria-label="Zkopírovat odkaz žákovi"
    >
      {stav === 'zkopirovano'
        ? 'Zkopírováno'
        : stav === 'chyba'
          ? 'Kopírování selhalo'
          : 'Zkopírovat odkaz'}
    </button>
  )
}
