'use client'

export function Odhlasit() {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch('/api/uzivatele/logout', { method: 'POST', credentials: 'include' })
        window.location.href = '/'
      }}
    >
      Odhlásit
    </button>
  )
}
