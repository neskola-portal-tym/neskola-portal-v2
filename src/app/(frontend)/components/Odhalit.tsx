'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Plynulé odhalení sekcí, až když se k nim dojede (kruhy a pruhy se při tom „naplní“).
 * Bez JavaScriptu nebo při vypnutých animacích se nic neschovává.
 */
export function Odhalit() {
  const cesta = usePathname()
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const prvky = document.querySelectorAll<HTMLElement>('.stack > *, .odznaky li, .dalsi li')
    const pozorovatel = new IntersectionObserver(
      (zaznamy) => {
        for (const z of zaznamy) {
          if (z.isIntersecting) {
            z.target.classList.add('vidim')
            pozorovatel.unobserve(z.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
    )
    prvky.forEach((p) => {
      p.classList.remove('vidim')
      pozorovatel.observe(p)
    })
    return () => pozorovatel.disconnect()
  }, [cesta])
  return null
}
