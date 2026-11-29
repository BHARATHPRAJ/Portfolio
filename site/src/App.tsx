import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { content } from './content'

const ARM_ANGLE = -30
const RIGHT_ARM_LEN = 95
const LEFT_ARM_LEN = 113
const MAX_STRETCH = 3
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const BODY_CENTER_X = 150
const RIGHT_REST_DEG = 111
const LEFT_REST_DIR = 90
const VIEW_X = -30
const VIEW_Y = -60
const VIEW_W = 350
const VIEW_H = 360

const pencil = { fill: 'none', strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

type PanelId = 'about' | 'experience' | 'skills' | 'projects' | 'contact'

const panelTitles: Record<PanelId, string> = { about: 'About', experience: 'Experience', skills: 'Skills', projects: 'Projects', contact: 'Contact' }
const tiltIndex: Record<PanelId, number> = { about: 0, experience: 1, skills: 2, projects: 1, contact: 2 }

const SKILL_PREVIEW_COUNT = 8
const allSkills = content.skills.flatMap(g => g.items)
const chipList = { margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 6 } as const

// Public paths in content.ts start with "/", so prefix the Vite base (e.g. "/Portfolio/" on GitHub Pages).
const assetUrl = (path: string) => (path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : path)

const iconStyle = (icon: string) => ({
  width: 14,
  height: 14,
  flex: 'none',
  background: 'var(--ink)',
  mask: `url(${assetUrl(icon)}) center / contain no-repeat`,
  WebkitMask: `url(${assetUrl(icon)}) center / contain no-repeat`,
})

const skillChip = (s: (typeof allSkills)[number]) => (
  <li key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '2px 8px', border: '1px solid var(--muted)', borderRadius: 999, fontSize: '0.8rem' }}>
    {s.icon && <span role="img" aria-label={s.name} style={iconStyle(s.icon)} />}
    {s.name}
  </li>
)

// converts a client point to figure coordinates; null when the figure is not laid out
const toSvgPoint = (svg: SVGSVGElement | null, clientX: number, clientY: number): Point | null => {
  if (!svg) return null
  const r = svg.getBoundingClientRect()
  const scale = r.width / VIEW_W
  return { x: (clientX - r.left) / scale + VIEW_X, y: (clientY - r.top) / scale + VIEW_Y }
}

const contactLink = (href: string, label: string, icon: string, extra?: { download?: boolean; external?: boolean }, onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void) => (
  <a
    key={label}
    href={assetUrl(href)}
    onClick={onClick}
    {...(extra?.external ? { target: '_blank', rel: 'noreferrer' } : {})}
    {...(extra?.download ? { download: true } : {})}
    style={{ color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
  >
    <span aria-hidden="true" style={iconStyle(icon)} />
    {label}
  </a>
)

const panel = { width: '100%', padding: 16, border: '2px solid var(--ink)', borderRadius: 8, background: 'var(--paper)', boxSizing: 'border-box' as const }
const heading = { margin: '0 0 6px', fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontSize: '1.3rem', color: 'var(--ink)' }
const body = { margin: 0, fontFamily: 'Arial, sans-serif', fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--ink)' }
const aboutPara = { ...body, marginTop: 12 }

const tilt = (deg?: number) => (deg === undefined ? 'none' : `rotate(${deg}deg)`)

const buttonStyle = { padding: '6px 14px', fontFamily: 'Arial, sans-serif', fontSize: '0.9rem', color: 'var(--ink)', background: 'var(--paper)', border: '2px solid var(--ink)', borderRadius: 6, cursor: 'pointer' }

const nameLetters = ['B', 'h', 'a', 'r', 'a', 't', 'h', ' ', 'P', '.']

type Shuffle = {
  rowReverse: boolean
  asideReverse: boolean
  tilts: number[]
  offsets: { x: number; y: number; r: number }[]
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

const readStorage = (key: string) => {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

const writeStorage = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // storage can be blocked (private mode, policies); the theme still applies for this visit
  }
}

const shuffleLayout = (): Shuffle => ({
  rowReverse: Math.random() < 0.5,
  asideReverse: Math.random() < 0.5,
  tilts: [rand(-4, 4), rand(-4, 4), rand(-4, 4)],
  offsets: nameLetters.map(() => ({ x: rand(-8, 8), y: rand(-8, 8), r: rand(-12, 12) })),
})

const greetings = [
  'Hello',
  'नमस्ते',
  'নমস্কার',
  'నమస్కారం',
  'नमस्कार',
  'வணக்கம்',
  'નમસ્તે',
  'ನಮಸ್ಕಾರ',
  'നമസ്കാരം',
  'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
  'ନମସ୍କାର',
  'Hola',
  'Bonjour',
  'Hallo',
  'Ciao',
  'Olá',
  'こんにちは',
  '你好',
  '안녕하세요',
  'مرحبا',
  'Привет',
  'Habari',
]

type Pose = { deg: number; stretch: number }
type Point = { x: number; y: number }

const normDeg = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180

const aimAt = (target: Point, shoulder: Point, restDeg: number, armLen: number): Pose => {
  const dx = target.x - shoulder.x
  const dy = target.y - shoulder.y
  return {
    deg: normDeg((Math.atan2(dy, dx) * 180) / Math.PI - restDeg),
    stretch: Math.min(MAX_STRETCH, Math.max(1, Math.hypot(dx, dy) / armLen)),
  }
}

const RIGHT_REST: Pose = { deg: RIGHT_REST_DEG, stretch: 1 }
const LEFT_REST: Pose = { deg: 0, stretch: 1 }

export default function App() {
  const [shuffle, setShuffle] = useState<Shuffle | null>(null)
  const [hello, setHello] = useState(0)
  const [waving, setWaving] = useState(true)
  const [leftOn, setLeftOn] = useState(false)
  const [rightOn, setRightOn] = useState(false)
  const [pointer, setPointer] = useState<Point | null>(null)
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY)
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  const ARM_TRANSITION = reduceMotion ? 'none' : 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
  const [openPanel, setOpenPanel] = useState<PanelId | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  // a touch tap is followed by a click that would hit the new backdrop; swallow that one click
  const swallowBackdropClickRef = useRef(false)
  const swallowTimerRef = useRef<number | null>(null)
  const pendingContactTimerRef = useRef<number | null>(null)
  useEffect(() => () => {
    if (swallowTimerRef.current !== null) window.clearTimeout(swallowTimerRef.current)
    if (pendingContactTimerRef.current !== null) window.clearTimeout(pendingContactTimerRef.current)
  }, [])
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  // return focus to whatever opened the popup, and move focus into the popup when it opens
  useEffect(() => {
    if (openPanel === null) openerRef.current?.focus({ preventScroll: true })
    else closeButtonRef.current?.focus({ preventScroll: true })
  }, [openPanel])
  const openPanelFrom = (id: PanelId, fromTouch = false) => {
    openerRef.current = document.activeElement as HTMLElement | null
    if (fromTouch) {
      swallowBackdropClickRef.current = true
      swallowTimerRef.current = window.setTimeout(() => { swallowBackdropClickRef.current = false }, 500)
    }
    setOpenPanel(id)
  }
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readStorage('theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeStorage('theme', theme)
  }, [theme])

  useEffect(() => {
    const id = window.setInterval(() => {
      setHello(i => {
        let next = i
        while (next === i) next = Math.floor(Math.random() * greetings.length)
        return next
      })
    }, 10000)
    return () => window.clearInterval(id)
  }, [])

  // clicks on the figure toggle the arm on that side; the hand has its own handler
  const onFigureClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    // the second click of a double-click should not move the arms
    if (e.detail > 1) return
    if ((e.target as Element).closest('.arm-hand')) return
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const bodyX = r.left + ((BODY_CENTER_X - VIEW_X) * r.width) / VIEW_W
    const p = toSvgPoint(svg, e.clientX, e.clientY)
    if (p) setPointer(p)
    setWaving(false)
    if (e.clientX < bodyX) setLeftOn(v => !v)
    else setRightOn(v => !v)
  }

  useEffect(() => {
    if (!openPanel) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPanel(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openPanel])

  // the pointer only matters while an arm is engaged; moves are throttled to one update per frame
  const engaged = leftOn || rightOn
  useEffect(() => {
    if (!engaged) return
    let frame = 0
    let latest: Point | null = null
    const onDown = (e: PointerEvent) => {
      const p = toSvgPoint(svgRef.current, e.clientX, e.clientY)
      if (p) setPointer(p)
    }
    const onMove = (e: PointerEvent) => {
      latest = toSvgPoint(svgRef.current, e.clientX, e.clientY)
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          if (latest) setPointer(latest)
        })
      }
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [engaged])

  const leftPose = leftOn && pointer ? aimAt(pointer, { x: 100, y: 168 }, LEFT_REST_DIR, LEFT_ARM_LEN) : LEFT_REST
  const rightPose = rightOn && pointer ? aimAt(pointer, { x: 200, y: 168 }, ARM_ANGLE, RIGHT_ARM_LEN) : RIGHT_REST

  const panelBody = (id: PanelId, expanded: boolean) => {
    switch (id) {
      case 'about':
        return (
          <>
            <p style={body}><strong>{content.headline}</strong></p>
            {(expanded ? content.summary : content.summary.slice(0, 1)).map((p, i) => <p key={i} style={aboutPara}>{p}</p>)}
          </>
        )
      case 'experience':
        return (
          <>
            {content.roles.map(r => (
              <div key={r.company + r.role} style={{ ...body, marginBottom: 12 }}>
                <strong>{r.role}</strong>, {r.company}
                <div style={{ fontSize: '0.85rem' }}>{r.dates}</div>
                {expanded && (
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {r.outcomes.map(o => <li key={o}>{o}</li>)}
                  </ul>
                )}
              </div>
            ))}
            {!expanded && <div style={{ ...body, fontSize: '0.85rem' }}>Open the panel for the full list.</div>}
          </>
        )
      case 'skills':
        if (!expanded) {
          return (
            <>
              <ul style={chipList}>{allSkills.slice(0, SKILL_PREVIEW_COUNT).map(skillChip)}</ul>
              <p style={{ ...body, fontSize: '0.8rem', margin: '8px 0 0' }}>
                {allSkills.length} skills. Open the panel for the full list.
              </p>
            </>
          )
        }
        return content.skills.map(group => (
          <div key={group.category} style={{ ...body, marginBottom: 10 }}>
            <strong style={{ fontSize: '0.85rem' }}>{group.category}</strong>
            <ul style={{ ...chipList, margin: '4px 0 0' }}>{group.items.map(skillChip)}</ul>
          </div>
        ))
      case 'projects':
        if (!expanded) {
          return (
            <>
              {content.projects.map(p => (
                <div key={p.name} style={{ ...body, marginBottom: 8 }}><strong>{p.name}</strong></div>
              ))}
              <div style={{ ...body, fontSize: '0.85rem' }}>Open the panel for the full list.</div>
            </>
          )
        }
        return content.projects.map(p => (
          <div key={p.name} style={{ ...body, marginBottom: 12 }}>
            <strong>{p.name}</strong>
            <div style={{ marginTop: 4 }}>{p.problem}</div>
            {(p.role || p.stack) && <div style={{ fontSize: '0.85rem' }}>{[p.role, p.stack].filter(Boolean).join(' · ')}</div>}
            {p.link && <a href={p.link} target="_blank" rel="noreferrer" style={{ color: 'var(--ink)' }}>View project</a>}
          </div>
        ))
      case 'contact': {
        const items = [
          { href: `mailto:${content.email}`, label: content.email, icon: '/contact/gmail.svg', extra: undefined },
          { href: content.linkedin, label: 'LinkedIn', icon: '/contact/linkedin.svg', extra: { external: true } },
          { href: content.github, label: 'GitHub', icon: '/contact/github.svg', extra: { external: true } },
          { href: '/resume.pdf', label: 'Download resume', icon: '/contact/resume.svg', extra: { download: true } },
        ]
        // in the card a single click follows the link after a short wait, so a double-click can cancel it and open the popup
        const go = (i: (typeof items)[number]) => {
          if (i.extra?.external) window.open(i.href, '_blank', 'noopener,noreferrer')
          else window.location.href = i.href
        }
        return (
          <div style={{ ...body, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map(i => contactLink(i.href, i.label, i.icon, i.extra, expanded ? undefined : e => {
              // modified clicks and keyboard activation (detail 0) keep the browser's default behaviour
              if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.detail === 0 || i.extra?.download) return
              e.preventDefault()
              if (e.detail > 1) return
              pendingContactTimerRef.current = window.setTimeout(() => { pendingContactTimerRef.current = null; go(i) }, 250)
            }))}
          </div>
        )
      }
    }
  }

  // double-click a panel to open it in the popup; the popup copy uses its own heading id
  const cancelPendingContact = () => {
    if (pendingContactTimerRef.current !== null) { window.clearTimeout(pendingContactTimerRef.current); pendingContactTimerRef.current = null }
  }
  const renderPanel = (id: PanelId, expanded: boolean) => {
    const headingId = expanded ? `${id}-popup-heading` : `${id}-heading`
    return (
      <section
        aria-labelledby={headingId}
        title={expanded ? undefined : 'Tap, double-click, or press Enter to open'}
        onDoubleClick={expanded ? undefined : () => {
          cancelPendingContact()
          openPanelFrom(id)
        }}
        onPointerUp={expanded ? undefined : e => {
          // taps on a link fall through to the link itself; taps elsewhere on the card open the popup
          if (e.pointerType === 'touch' && !(e.target as Element).closest('a')) openPanelFrom(id, true)
        }}
        style={{
          ...panel,
          width: expanded ? 'min(680px, 100%)' : panel.width,
          padding: expanded ? 32 : panel.padding,
          maxHeight: expanded ? 'calc(100vh - 32px)' : undefined,
          overflowY: expanded ? 'auto' : undefined,
          cursor: expanded ? undefined : 'pointer',
          transform: expanded ? 'none' : tilt(shuffle?.tilts[tiltIndex[id]]),
          transition: 'transform 0.4s ease',
        }}
      >
        <h2 id={headingId} style={expanded ? { ...heading, fontSize: '1.8rem' } : heading}>
          {expanded ? panelTitles[id] : (
            // the heading button is the keyboard route into a card; mouse and touch use the handlers on the card
            <button
              type="button"
              onClick={e => { if (e.detail === 0) openPanelFrom(id) }}
              style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', textAlign: 'inherit', cursor: 'pointer' }}
            >
              {panelTitles[id]}
            </button>
          )}
        </h2>
        {panelBody(id, expanded)}
        {expanded && <button ref={closeButtonRef} type="button" onClick={() => setOpenPanel(null)} style={{ ...buttonStyle, marginTop: 16 }}>Close</button>}
      </section>
    )
  }

  return (
    <>
    <main inert={openPanel !== null} style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: shuffle?.rowReverse ? 'row-reverse' : 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'center', gap: 24, padding: '104px 16px 16px', boxSizing: 'border-box', background: 'var(--bg)' }}>
      <header className="site-header" aria-label="Bharath P." style={{ textAlign: 'center', fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontWeight: 700, fontSize: 'clamp(1.4rem, 5vw, 2.2rem)', letterSpacing: 4, color: 'var(--ink)' }}>
        {nameLetters.map((ch, i) => {
          const o = shuffle?.offsets[i]
          return (
            <span key={i} aria-hidden="true" style={{ display: 'inline-block', transform: o ? `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg)` : 'none', transition: 'transform 0.4s ease' }}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          )
        })}
      </header>
      <div className="site-toggles">
        <button type="button" aria-pressed={shuffle !== null} onClick={() => setShuffle(shuffleLayout())} style={buttonStyle}>Shuffle</button>
        <button type="button" aria-pressed={shuffle === null} onClick={() => setShuffle(null)} style={buttonStyle}>Restore</button>
        <button type="button" onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} style={buttonStyle}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
      </div>

      {/* popup is outside <main> so the page behind it can be made inert */}
      <div className="side-col" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {renderPanel('about', false)}
        {renderPanel('contact', false)}
      </div>

      <div className="figure-col" onClick={onFigureClick} style={{ position: 'relative', flex: '0 1 560px', maxWidth: '100%' }}>
        <div className="hello-bubble" style={{ minWidth: 130, padding: '12px 18px', textAlign: 'center', fontFamily: "'Segoe Print', 'Comic Sans MS', cursive", fontSize: '1.3rem', color: 'var(--ink)', background: 'var(--paper)', border: '2px solid var(--ink)', borderRadius: '50% / 60%' }}>
          {greetings[hello]}
        </div>
      <svg ref={svgRef} viewBox={`${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`} role="group" aria-label="Pencil sketch of the upper body to the stomach of 11 BHARATH" style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible', stroke: 'var(--ink)', fill: 'var(--ink)' }}>
        <defs>
          <filter id="pencil-wobble">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="3" />
          </filter>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" style={{ stroke: 'var(--muted)' }} strokeWidth="1" />
          </pattern>
        </defs>

        <g filter="url(#pencil-wobble)">
          <ellipse cx="150" cy="300" rx="90" ry="8" style={{ fill: 'var(--muted)' }} opacity="0.2" stroke="none" />

          {/* arms */}
          {/* left arm: waves on load, swings toward the mouse while engaged */}
          <g
            className={waving ? 'reach-arm-left' : undefined}
            style={{
              transformBox: 'view-box',
              transformOrigin: '100px 168px',
              transform: leftOn ? `rotate(${leftPose.deg}deg)` : undefined,
              transition: ARM_TRANSITION,
            }}
          >
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '100px 168px',
                transform: leftOn && leftPose.stretch > 1 ? `scale(1, ${leftPose.stretch})` : undefined,
                transition: ARM_TRANSITION,
              }}
            >
              <path d="M100 170 Q78 220 82 262 L98 264 Q98 220 112 185" {...pencil} />
            </g>
            <g
              style={{
                transform: leftOn && leftPose.stretch > 1 ? `translate(0px, ${(leftPose.stretch - 1) * 111}px)` : undefined,
                transition: ARM_TRANSITION,
              }}
            >
              <circle cx="92" cy="278" r="14" {...pencil} />
            </g>
          </g>

          {/* right arm stretched out, fist raised; waves once on load, follows the mouse while engaged, and clicking toggles engage */}
          <g
            className={waving ? 'right-arm reach-arm' : 'right-arm'}
            style={{
              transformBox: 'view-box',
              transformOrigin: '200px 168px',
              transform: `rotate(${rightPose.deg}deg)`,
              transition: ARM_TRANSITION,
            }}
          >
            <g
              className="arm-stretch"
              style={{
                transform: rightOn ? `rotate(${ARM_ANGLE}deg) scale(${rightPose.stretch}, 1) rotate(${-ARM_ANGLE}deg)` : undefined,
                transition: ARM_TRANSITION,
              }}
            >
              <path d="M200 168 Q240 150 262 124 L272 136 Q250 166 212 186" {...pencil} />
            </g>
            <g
              className="arm-hand"
              role="button"
              tabIndex={0}
              aria-label="Open About"
              style={{
                transform: rightOn ? `translate(${(rightPose.stretch - 1) * 82}px, ${(rightPose.stretch - 1) * -48}px)` : undefined,
                transition: ARM_TRANSITION,
              }}
              onClick={() => { if (!rightOn) openPanelFrom('about') }}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !rightOn) { e.preventDefault(); openPanelFrom('about') } }}
            >
              <circle cx="282" cy="120" r="14" {...pencil} />
            </g>
          </g>


          {/* neck */}
          <path d="M132 136 Q133 150 128 162 M168 136 Q167 150 172 162" {...pencil} />

          {/* ears, behind the head */}
          <ellipse cx="102" cy="100" rx="9" ry="14" {...pencil} />
          <ellipse cx="198" cy="100" rx="9" ry="14" {...pencil} />

          {/* head from behind */}
          <ellipse cx="150" cy="92" rx="46" ry="50" fill="url(#hatch)" strokeWidth="2.5" />

          {/* tufted hairline along the crown */}
          <path d="M106 96 Q100 62 124 52 L118 38 Q136 44 142 36 L146 24 Q158 36 160 42 L170 30 Q172 46 186 48 L182 60 Q204 70 194 96" {...pencil} />


          {/* shirt */}
          <path d="M96 160 Q150 140 204 160 L200 305 H100 Z" fill="none" strokeWidth="2.5" />
          <path d="M128 146 Q150 160 172 146" {...pencil} />
          <path d="M110 180 L190 180 M108 200 L192 200 M106 280 L194 280" style={{ stroke: 'var(--muted)' }} strokeWidth="1" fill="none" />
          <text x="150" y="225" textAnchor="middle" fontSize="44" fontWeight="700" fontFamily="'Segoe Print', 'Comic Sans MS', cursive">11</text>
        </g>
      </svg>
      </div>

      <aside className="side-col" style={{ display: 'flex', flexDirection: shuffle?.asideReverse ? 'column-reverse' : 'column', gap: 16, alignSelf: 'flex-start', transition: 'all 0.4s ease' }}>
        {renderPanel('experience', false)}
        {renderPanel('skills', false)}
        {renderPanel('projects', false)}
      </aside>

      <footer className="site-footer" style={{ width: '100%', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem', padding: '8px 0 0' }}>
        Tap or double-click a panel to open it. Tab and Enter also work. Press Escape to close.
        <br />
        Owned by Bharath P.
      </footer>
    </main>
      {openPanel && (
        <div
          className="panel-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${openPanel}-popup-heading`}
          tabIndex={-1}
          onClick={e => {
            if (swallowBackdropClickRef.current) { swallowBackdropClickRef.current = false; return }
            if (e.target === e.currentTarget) setOpenPanel(null)
          }}
          style={{ position: 'fixed', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'var(--overlay)', outline: 'none' }}
        >
          {renderPanel(openPanel, true)}
        </div>
      )}
    </>
  )
}
