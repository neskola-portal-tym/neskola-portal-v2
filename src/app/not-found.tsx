'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

type Point = { x: number; y: number }
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

const COLS = 22
const ROWS = 12
const TICK_MS = 140

const INITIAL_SNAKE: Point[] = [
  { x: 6, y: 6 },
  { x: 5, y: 6 },
  { x: 4, y: 6 },
]
const INITIAL_FOOD: Point = { x: 15, y: 6 }

export default function NotFound() {
  const pathname = usePathname() || '/unknown'
  const router = useRouter()

  useEffect(() => {
    const body = document.body
    const originalBackgroundColor = body.style.backgroundColor
    const originalColorScheme = body.style.colorScheme
    const originalTitle = document.title

    document.title = 'Stránka nenalezena | IT NeŠkola'

    const existingIcon = document.querySelector<HTMLLinkElement>("link[rel='icon']")
    const createdIcon = !existingIcon
    const icon = existingIcon ?? document.createElement('link')
    if (createdIcon) {
      icon.rel = 'icon'
      document.head.appendChild(icon)
    }
    const originalIconHref = existingIcon?.getAttribute('href')
    icon.href = '/symbol-itneskola.svg'

    body.style.colorScheme = 'light dark'
    body.style.backgroundColor = 'var(--bg, light-dark(#ffffff, #1c1c1c))'

    return () => {
      document.title = originalTitle
      body.style.backgroundColor = originalBackgroundColor
      body.style.colorScheme = originalColorScheme
      if (createdIcon) {
        icon.remove()
      } else if (originalIconHref) {
        icon.setAttribute('href', originalIconHref)
      } else {
        icon.removeAttribute('href')
      }
    }
  }, [])

  const [snakeMode, setSnakeMode] = useState(false)
  const [snakeState, setSnakeState] = useState<'RUNNING' | 'DEAD'>('RUNNING')
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE)
  const [food, setFood] = useState<Point>(INITIAL_FOOD)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [commandInput, setCommandInput] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [commandOutput, setCommandOutput] = useState<Array<{ command: string; output: string }>>([])

  const dirRef = useRef<Direction>('RIGHT')
  const nextDirRef = useRef<Direction>('RIGHT')
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const spawnFood = useCallback((currentSnake: Point[]): Point => {
    let candidate: Point
    do {
      candidate = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      }
    } while (currentSnake.some((p) => p.x === candidate.x && p.y === candidate.y))
    return candidate
  }, [])

  const startSnake = () => {
    dirRef.current = 'RIGHT'
    nextDirRef.current = 'RIGHT'
    setSnake(INITIAL_SNAKE)
    setFood(INITIAL_FOOD)
    setScore(0)
    setSnakeState('RUNNING')
    setSnakeMode(true)
  }

  const stopSnake = () => {
    setSnakeMode(false)
    setSnakeState('RUNNING')
  }

  const handleGoBack = () => {
    if (
      typeof window !== 'undefined' &&
      window.history.length > 1 &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back()
    } else {
      router.push('/')
    }
  }

  const handleCommandSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const command = commandInput.trim()
    if (!command) return

    setCommandInput('')
    setCommandHistory((history) => [...history, command])
    setHistoryIndex(-1)

    const normalizedCommand = command.toLowerCase()
    if (normalizedCommand === 'clear') {
      setCommandOutput([])
      return
    }

    let output: string
    if (normalizedCommand === 'help') {
      output = 'Příkazy: help, pwd, clear, ./snake, cd /, cd ..'
    } else if (normalizedCommand === 'pwd') {
      output = pathname
    } else if (normalizedCommand === './snake') {
      output = 'Spouštím textového hada...'
      startSnake()
    } else if (normalizedCommand === 'cd /') {
      output = 'Přecházím na úvod...'
      router.push('/')
    } else if (normalizedCommand === 'cd ..') {
      output = 'Vracím se zpět...'
      handleGoBack()
    } else {
      output = `bash: ${command}: příkaz nenalezen. Zadej help pro nápovědu.`
    }

    setCommandOutput((entries) => [...entries, { command, output }])
  }

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length === 0) return
      const nextIndex = historyIndex < 0 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setCommandInput(commandHistory[nextIndex] ?? '')
    } else if (e.key === 'ArrowDown' && historyIndex >= 0) {
      e.preventDefault()
      const nextIndex = historyIndex + 1
      setHistoryIndex(nextIndex >= commandHistory.length ? -1 : nextIndex)
      setCommandInput(commandHistory[nextIndex] ?? '')
    }
  }

  const steerSnake = useCallback((newDir: Direction) => {
    const cur = dirRef.current
    if (
      (newDir === 'UP' && cur === 'DOWN') ||
      (newDir === 'DOWN' && cur === 'UP') ||
      (newDir === 'LEFT' && cur === 'RIGHT') ||
      (newDir === 'RIGHT' && cur === 'LEFT')
    ) {
      return
    }
    nextDirRef.current = newDir
  }, [])

  useEffect(() => {
    if (!snakeMode || snakeState !== 'RUNNING') return

    const timer = setInterval(() => {
      setSnake((prev) => {
        const activeDir = nextDirRef.current
        dirRef.current = activeDir
        const head = prev[0]

        const rawX = head.x + (activeDir === 'RIGHT' ? 1 : activeDir === 'LEFT' ? -1 : 0)
        const rawY = head.y + (activeDir === 'DOWN' ? 1 : activeDir === 'UP' ? -1 : 0)

        const nextHead: Point = {
          x: (rawX + COLS) % COLS,
          y: (rawY + ROWS) % ROWS,
        }

        const hitSelf = prev.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)

        if (hitSelf) {
          setSnakeState('DEAD')
          return prev
        }

        const ate = nextHead.x === food.x && nextHead.y === food.y
        const nextSnake = [nextHead, ...prev]
        if (ate) {
          setScore((s) => {
            const nextScore = s + 1
            setBest((b) => Math.max(b, nextScore))
            return nextScore
          })
          setFood(spawnFood(nextSnake))
        } else {
          nextSnake.pop()
        }
        return nextSnake
      })
    }, TICK_MS)

    return () => clearInterval(timer)
  }, [snakeMode, snakeState, food, spawnFood])

  useEffect(() => {
    if (!snakeMode) return

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault()
      }

      if (k === 'q' || k === 'escape') {
        stopSnake()
        return
      }

      if (snakeState === 'DEAD' && (k === 'enter' || k === 'r' || k === ' ')) {
        startSnake()
        return
      }

      if (k === 'arrowup' || k === 'w') steerSnake('UP')
      else if (k === 'arrowdown' || k === 's') steerSnake('DOWN')
      else if (k === 'arrowleft' || k === 'a') steerSnake('LEFT')
      else if (k === 'arrowright' || k === 'd') steerSnake('RIGHT')
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [snakeMode, snakeState, steerSnake])

  const handleBoardTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleBoardTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    const t = e.changedTouches[0]
    touchStartRef.current = null
    if (!start || !t) return

    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return

    if (Math.abs(dx) > Math.abs(dy)) {
      steerSnake(dx > 0 ? 'RIGHT' : 'LEFT')
    } else {
      steerSnake(dy > 0 ? 'DOWN' : 'UP')
    }
  }

  const renderAsciiBoard = () => {
    const rowsStr: string[] = []
    rowsStr.push('+' + '-'.repeat(COLS) + '+')
    for (let y = 0; y < ROWS; y++) {
      let row = '|'
      for (let x = 0; x < COLS; x++) {
        if (snake[0]?.x === x && snake[0]?.y === y) {
          row += '@'
        } else if (snake.slice(1).some((s) => s.x === x && s.y === y)) {
          row += '#'
        } else if (food.x === x && food.y === y) {
          row += '*'
        } else {
          row += ' '
        }
      }
      row += '|'
      rowsStr.push(row)
    }
    rowsStr.push('+' + '-'.repeat(COLS) + '+')
    return rowsStr.join('\n')
  }

  return (
    <div style={{ maxWidth: 760, margin: '12px auto', padding: '0 4px' }}>
      <style>{`
      .tty-titlebar {
        display: grid;
        grid-template-columns: 1fr;
        align-items: center;
        gap: 8px;
        min-height: 36px;
        padding: 6px 12px;
        background: #1a1a1a;
        border-bottom: 1px solid #2a2a2a;
        color: #9ca3af;
        font-size: 11.5px;
      }
      .tty-title { display: flex; align-items: center; gap: 7px; min-width: 0; overflow: hidden; }
      .tty-title-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .tty-title-logo { height: 18px; width: auto; flex: none; }
      .tty-user { color: #4ade80; }
      .tty-path { color: #60a5fa; }
      .tty-command { color: #f3f4f6; }
      .tty-error { color: #f87171; }
      .tty-history { margin-bottom: 8px; overflow-wrap: anywhere; white-space: pre-wrap; }
      .tty-input-row { display: flex; align-items: center; gap: 6px; }
      .tty-input {
        flex: 1;
        min-width: 0;
        padding: 0;
        border: 0;
        margin: 0;
        background: transparent;
        color: #ffffff;
        font: inherit;
        outline: none;
        caret-color: #ffffff;
      }
      .tty-input:focus-visible { outline: none; }
      .tty-prompt { display: inline; flex: none; margin: 0; font-weight: 400; }
      @media (max-width: 480px) {
        .tty-titlebar { grid-template-columns: 1fr; }
      }
      .tty-action {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #181818;
        color: #e5e7eb;
        border: 1px solid #3a3a3a;
        border-radius: 4px;
        padding: 6px 12px;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .tty-action:active {
        background: #2c2c2c;
        border-color: #6b7280;
      }
      .tty-dpad-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 44px;
        background: #181818;
        color: #f3f4f6;
        border: 1px solid #3a3a3a;
        border-radius: 4px;
        font: inherit;
        font-size: 16px;
        cursor: pointer;
        user-select: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .tty-dpad-btn:active {
        background: #2f2f2f;
        border-color: #9ca3af;
      }
      `}</style>

      <div
        style={{
          backgroundColor: '#0c0c0c',
          color: '#cccccc',
          fontFamily:
            '"DejaVu Sans Mono", "Liberation Mono", Menlo, Monaco, Consolas, "Courier New", monospace',
          fontSize: 'clamp(12px, 3vw, 13.5px)',
          lineHeight: 1.5,
          borderRadius: 6,
          border: '1px solid #2a2a2a',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.55)',
          overflow: 'hidden',
        }}
      >
        <div className="tty-titlebar">
          <span className="tty-title">
            <picture>
              <source srcSet="/logo-itneskola-negativ.svg" media="(prefers-color-scheme: dark)" />
              <img className="tty-title-logo" src="/logo-itneskola.svg" alt="" aria-hidden="true" />
            </picture>
            <span className="tty-title-text">Terminal - it@neskola:{pathname}</span>
          </span>
        </div>

        <div style={{ padding: '12px 14px' }}>
          <div style={{ color: '#9ca3af', marginBottom: 4 }}>
            Linux neskola-tty1 6.8.0-neskola #404-SMP x86_64 GNU/Linux
          </div>
          <div style={{ marginBottom: 4 }}>
            <span className="tty-user">it@neskola</span>:
            <span className="tty-path">{pathname}</span>
            <span> $ </span>
            <span className="tty-command">stat "{pathname}"</span>
          </div>
          <div className="tty-error" style={{ marginBottom: 10 }}>
            {`stat: cannot statx '${pathname}': No such file or directory (ENOENT / 404)`}
          </div>

          {!snakeMode ? (
            <div style={{ marginTop: 8 }}>
              <div style={{ color: '#cccccc', marginBottom: 10 }}>
                Tahle stránka v systému není. Můžeš se vrátit na úvod nebo si zkrátit chvíli v
                textovém hadovi:
              </div>

              <div className="tty-history" aria-live="polite">
                {commandOutput.map(({ command, output }, index) => (
                  <div key={`${index}-${command}`}>
                    <div>
                      <span className="tty-user">it@neskola</span>:
                      <span className="tty-path">{pathname}</span>
                      <span> $ </span>
                      <span className="tty-command">{command}</span>
                    </div>
                    <div>{output}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCommandSubmit} className="tty-input-row">
                <label className="tty-prompt" htmlFor="tty-command">
                  <span className="tty-user">it@neskola</span>:
                  <span className="tty-path">{pathname}</span>
                  <span> $</span>
                </label>
                <input
                  id="tty-command"
                  className="tty-input"
                  aria-label="Příkaz"
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  onKeyDown={handleCommandKeyDown}
                />
              </form>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                <button type="button" className="tty-action" onClick={startSnake}>
                  ./snake
                </button>
                <Link href="/" className="tty-action">
                  cd / (Úvod)
                </Link>
                <button type="button" className="tty-action" onClick={handleGoBack}>
                  cd .. (Zpět)
                </button>
              </div>
            </div>
          ) : (
            <div
              onTouchStart={handleBoardTouchStart}
              onTouchEnd={handleBoardTouchEnd}
              style={{
                marginTop: 6,
                touchAction: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: 12,
                  color: '#d1d5db',
                  marginBottom: 4,
                }}
              >
                <span>{`score=${score}  best=${best}  (@=head #=body *=food)`}</span>
                {snakeState === 'DEAD' && (
                  <span style={{ color: '#f87171', fontWeight: 700 }}>[SELF_COLLISION]</span>
                )}
              </div>

              <pre
                style={{
                  width: 'fit-content',
                  margin: '4px auto 10px',
                  fontFamily: 'inherit',
                  fontSize: 'clamp(10px, 2.75vw, 13.5px)',
                  lineHeight: 1.15,
                  color: snakeState === 'DEAD' ? '#fca5a5' : '#e5e7eb',
                  overflowX: 'hidden',
                }}
              >
                {renderAsciiBoard()}
              </pre>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 52px)',
                  gap: 6,
                  justifyContent: 'center',
                  margin: '8px 0 12px',
                }}
              >
                <div />
                <button
                  type="button"
                  className="tty-dpad-btn"
                  onClick={() => steerSnake('UP')}
                  aria-label="Nahoru"
                >
                  ↑
                </button>
                <div />
                <button
                  type="button"
                  className="tty-dpad-btn"
                  onClick={() => steerSnake('LEFT')}
                  aria-label="Doleva"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="tty-dpad-btn"
                  onClick={() => steerSnake('DOWN')}
                  aria-label="Dolů"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="tty-dpad-btn"
                  onClick={() => steerSnake('RIGHT')}
                  aria-label="Doprava"
                >
                  →
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  paddingTop: 8,
                  borderTop: '1px solid #222222',
                }}
              >
                {snakeState === 'DEAD' && (
                  <button type="button" className="tty-action" onClick={startSnake}>
                    Hrát znovu
                  </button>
                )}
                <button type="button" className="tty-action" onClick={stopSnake}>
                  Ukončit hada
                </button>
                <Link href="/" className="tty-action">
                  cd / (Úvod)
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
