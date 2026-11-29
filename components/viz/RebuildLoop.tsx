'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  STEPS,
  THRESHOLD,
  WIDTHS,
  t,
  type Lang,
  type Stage,
  type Step,
  type Width,
} from '@/data/charts/craft-rebuild'

/**
 * Craft Anything 재구현 한 번의 루프: 루프 레일 + 점수 타임라인 + 원본/빌드 비교 + 통계.
 * 토큰은 React가 그리고, 움직임은 rAF 루프가 ref의 transform만 갱신한다.
 * reduced-motion이거나 화면 밖이면 루프를 돌리지 않는다.
 */

const SCENE_BG = 'radial-gradient(120% 120% at 62% 38%, #3a2413 0%, #241708 45%, #150d05 100%)'
const SCENE_INK = '#e9ddc9'
const SCENE_DIM = '#8f7f68'
const AMBER = '#f2b45a'
const GREEN = '#7cb342'
const SANS = 'var(--font-family-sans)'
const MONO = 'var(--font-mono)'

const DISPLAY_W: Record<Width, number> = { 1440: 960, 768: 640, 390: 390 }
const DISPLAY_H: Record<Width, number> = { 1440: 600, 768: 853, 390: 844 }
const CYCLE_MS = 6000

/* 루프 레일 기하 */
const CC = { x: 330, y: 115, r: 85 }
const ANGLE: Record<'build' | 'check' | 'refine', number> = { build: -125, check: 0, refine: 125 }
const NODE: Record<Stage, { x: number; y: number; r: number }> = {
  study: { x: 72, y: 115, r: 28 },
  build: { x: 281, y: 45, r: 26 },
  check: { x: 415, y: 115, r: 40 },
  refine: { x: 281, y: 185, r: 26 },
  ready: { x: 680, y: 115, r: 30 },
}
const STAGE_ORDER: Stage[] = ['study', 'build', 'check', 'refine', 'ready']
const INITIAL_ANGLE = ANGLE.build + 360 * 0.3

function polar(deg: number) {
  const a = (deg * Math.PI) / 180
  return { x: CC.x + CC.r * Math.cos(a), y: CC.y + CC.r * Math.sin(a) }
}

function arc(from: number, to: number) {
  const p = polar(from)
  const q = polar(to)
  return `M${p.x.toFixed(1)},${p.y.toFixed(1)} A${CC.r} ${CC.r} 0 0 1 ${q.x.toFixed(1)},${q.y.toFixed(1)}`
}

const GAP = { build: 21, check: 30, refine: 21 }
const ARCS = [
  arc(ANGLE.build + GAP.build, ANGLE.check - GAP.check),
  arc(ANGLE.check + GAP.check, ANGLE.refine - GAP.refine),
  arc(ANGLE.refine + GAP.refine, ANGLE.build + 360 - GAP.build),
]

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

/* 타임라인 기하 */
const TL = { w: 760, h: 250, l: 48, r: 736, top: 28, bottom: 204, yMin: 40, yMax: 100 }

function niceStep(max: number) {
  for (const s of [5, 10, 15, 20, 30, 60]) if (max / s <= 6) return s
  return 60
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="text-muted">{label}</span>
        <span className="text-ink font-semibold tabular-nums">{fmt(value)}</span>
      </div>
      <div className="bg-line relative mt-1 h-2 rounded-full">
        <div
          className="bg-accent absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
        <div
          aria-hidden="true"
          className="bg-ink absolute -top-0.5 -bottom-0.5 w-0.5 rounded"
          style={{ left: `${THRESHOLD}%` }}
        />
      </div>
    </div>
  )
}

export default function RebuildLoop({ lang = 'ko' }: { lang?: Lang }) {
  const l = t[lang]
  const steps = STEPS
  const uid = useId().replace(/:/g, '')
  const railTitleId = `${uid}-rail`
  const tlTitleId = `${uid}-tl`
  const areaId = `${uid}-area`
  const arrowId = `${uid}-arrow`

  const [sel, setSel] = useState(Math.max(0, steps.length - 1))
  const [width, setWidth] = useState<Width>(1440)
  const [pos, setPos] = useState(50)
  const [showDiff, setShowDiff] = useState(false)

  const figRef = useRef<HTMLElement>(null)
  const tokenRef = useRef<SVGGElement>(null)
  const pointRefs = useRef<(SVGGElement | null)[]>([])
  const [inView, setInView] = useState(false)
  const [reduce, setReduce] = useState(true) // 확인 전에는 움직이지 않는다

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduce(mq.matches)
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = figRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduce || !inView) return
    const t0 = performance.now() - 0.3 * CYCLE_MS
    let raf = 0
    const loop = (now: number) => {
      const u = ((now - t0) / CYCLE_MS) % 1
      const p = polar(ANGLE.build + 360 * u)
      tokenRef.current?.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduce, inView])

  if (steps.length === 0) return null
  const idx = Math.min(sel, steps.length - 1)
  const step: Step = steps[idx]
  const shot = step.shots?.[width] ?? null
  const pw = step.perWidth?.[width] ?? null
  const kindLabel =
    step.kind === 'self' ? l.selfCheck : step.kind === 'check' ? l.officialCheck : l.kindStudy
  const initTok = polar(INITIAL_ANGLE)

  /* 타임라인 좌표 */
  const maxMin = Math.max(10, ...steps.map((s) => s.minute))
  const xMax = maxMin * 1.06
  const tick = niceStep(xMax)
  const xs = (m: number) => TL.l + (m / xMax) * (TL.r - TL.l)
  const ys = (v: number) =>
    TL.bottom -
    ((Math.max(TL.yMin, Math.min(TL.yMax, v)) - TL.yMin) / (TL.yMax - TL.yMin)) *
      (TL.bottom - TL.top)
  const scored = steps.map((s, i) => ({ s, i })).filter((o) => o.s.score !== null)
  const line = scored.map(
    (o) => `${xs(o.s.minute).toFixed(1)},${ys(o.s.score as number).toFixed(1)}`
  )
  const areaPath =
    scored.length > 1
      ? `M${line.join(' L')} L${xs(scored[scored.length - 1].s.minute).toFixed(1)},${TL.bottom} L${xs(scored[0].s.minute).toFixed(1)},${TL.bottom} Z`
      : ''
  const tabIdx = scored.some((o) => o.i === idx) ? idx : (scored[0]?.i ?? -1)

  const onPointKey = (e: KeyboardEvent) => {
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -1
          : 0
    if (!dir) return
    e.preventDefault()
    const pos2 = scored.findIndex((o) => o.i === (tabIdx >= 0 ? tabIdx : idx))
    const next = scored[Math.max(0, Math.min(scored.length - 1, pos2 + dir))]
    if (!next) return
    setSel(next.i)
    pointRefs.current[next.i]?.focus()
  }

  const pill =
    'text-ink border-line bg-surface focus-visible:outline-accent inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-45'
  const pillOn = {
    borderColor: 'var(--accent)',
    background: 'color-mix(in srgb, var(--accent) 16%, var(--surface))',
  }

  return (
    <figure ref={figRef} aria-label={l.figLabel} className="my-8 grid gap-4">
      {/* 1. 루프 레일 */}
      <div
        className="border-line overflow-hidden rounded-2xl border"
        style={{ background: SCENE_BG }}
      >
        <svg
          viewBox="0 0 760 230"
          role="img"
          aria-labelledby={railTitleId}
          className="block h-auto w-full"
        >
          <title id={railTitleId}>{l.railTitle}</title>
          <defs>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M1,1 L9,5 L1,9 Z" fill={SCENE_DIM} />
            </marker>
          </defs>

          {ARCS.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke={SCENE_DIM}
              strokeWidth={1.5}
              strokeDasharray="5 5"
              markerEnd={`url(#${arrowId})`}
            />
          ))}
          <path
            d="M98,102 Q165,58 253,50"
            fill="none"
            stroke={SCENE_DIM}
            strokeWidth={1.5}
            markerEnd={`url(#${arrowId})`}
          />
          <path
            d="M457,115 L646,115"
            fill="none"
            stroke={SCENE_DIM}
            strokeWidth={1.5}
            markerEnd={`url(#${arrowId})`}
          />

          {STAGE_ORDER.map((id) => {
            const n = NODE[id]
            const on = step.stage === id
            const isCheck = id === 'check'
            return (
              <g key={id}>
                {on && <circle cx={n.x} cy={n.y} r={n.r + 8} fill={AMBER} opacity={0.16} />}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r}
                  fill={on ? '#3a2a14' : '#1a1108'}
                  stroke={on ? AMBER : '#5a4630'}
                  strokeWidth={on ? 2.5 : 1.5}
                />
                {isCheck ? (
                  <>
                    <text
                      x={n.x}
                      y={n.y - 14}
                      textAnchor="middle"
                      fill={on ? AMBER : SCENE_DIM}
                      fontFamily={MONO}
                      fontSize={11}
                      letterSpacing={1}
                    >
                      {l.stages.check.toUpperCase()}
                    </text>
                    <text
                      x={n.x}
                      y={n.y + 18}
                      textAnchor="middle"
                      fill={SCENE_INK}
                      fontFamily={SANS}
                      fontSize={step.score !== null && !Number.isInteger(step.score) ? 24 : 30}
                      fontWeight={700}
                    >
                      {step.score === null ? '–' : fmt(step.score)}
                    </text>
                  </>
                ) : (
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fill={on ? AMBER : SCENE_INK}
                    fontFamily={MONO}
                    fontSize={12}
                    fontWeight={on ? 700 : 400}
                  >
                    {l.stages[id]}
                  </text>
                )}
              </g>
            )
          })}

          <g
            ref={tokenRef}
            transform={`translate(${initTok.x.toFixed(1)} ${initTok.y.toFixed(1)})`}
            aria-hidden="true"
          >
            <circle r={13} fill={AMBER} opacity={0.18} />
            <circle r={8} fill={AMBER} opacity={0.35} />
            <circle r={4} fill="#fff3d6" />
          </g>

          <text x={16} y={214} fill={SCENE_DIM} fontFamily={MONO} fontSize={11}>
            {step.label[lang]} · {step.minute}
            {l.minute}
          </text>
        </svg>
      </div>

      {/* 단계 선택 */}
      <div role="group" aria-label={l.stepsLabel} className="flex flex-wrap gap-1.5">
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === idx}
            onClick={() => setSel(i)}
            className={`${pill} !px-2.5 !py-0.5 !text-xs`}
            style={i === idx ? pillOn : undefined}
          >
            <span aria-hidden="true" className="font-mono">
              {s.kind === 'self' ? '○' : s.kind === 'check' ? '◆' : '·'}
            </span>
            {s.label[lang]}
          </button>
        ))}
      </div>

      {/* 2. 비교 뷰어 + 통계 */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-start gap-2" role="group" aria-label={l.compareLabel}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted font-mono text-[11px] tracking-wider uppercase">
              {l.width}
            </span>
            {WIDTHS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={w === width}
                onClick={() => setWidth(w)}
                className={`${pill} font-mono tabular-nums`}
                style={w === width ? pillOn : undefined}
              >
                {w}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={showDiff && !!shot?.diff}
              aria-disabled={!shot?.diff}
              onClick={() => shot?.diff && setShowDiff((v) => !v)}
              className={`${pill} ml-auto`}
              style={showDiff && shot?.diff ? pillOn : undefined}
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: '#ff8a3d' }}
              />
              {l.diffTiles}
            </button>
          </div>

          <div
            className="border-line flex justify-center overflow-hidden rounded-2xl border p-3"
            style={{ background: SCENE_BG }}
          >
            {shot ? (
              <div
                className="relative max-h-[560px] w-full overflow-hidden"
                style={{
                  maxWidth: DISPLAY_W[width],
                  borderRadius: width === 390 ? 18 : 6,
                  boxShadow: width === 390 ? '0 0 0 3px #3b2e1e' : undefined,
                }}
              >
                <img
                  src={shot.original}
                  alt={`${l.original} ${width}`}
                  width={DISPLAY_W[width]}
                  height={DISPLAY_H[width]}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full select-none"
                  draggable={false}
                />
                {shot.build && (
                  <>
                    <div
                      className="absolute top-0 left-0 w-full"
                      style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
                    >
                      <img
                        src={shot.build}
                        alt={`${l.build} ${width}`}
                        width={DISPLAY_W[width]}
                        height={DISPLAY_H[width]}
                        loading="lazy"
                        decoding="async"
                        className="block h-auto w-full select-none"
                        draggable={false}
                      />
                      {showDiff && shot.diff && (
                        <img
                          src={shot.diff}
                          alt=""
                          aria-hidden="true"
                          width={DISPLAY_W[width]}
                          height={DISPLAY_H[width]}
                          decoding="async"
                          className="absolute top-0 left-0 block h-auto w-full select-none"
                          draggable={false}
                        />
                      )}
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-0.5"
                      style={{ left: `${pos}%`, background: AMBER, transform: 'translateX(-1px)' }}
                    >
                      <span
                        className="absolute top-[min(50%,280px)] left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold"
                        style={{ background: AMBER, color: '#241708' }}
                      >
                        ↔
                      </span>
                    </div>
                    <span
                      className="pointer-events-none absolute top-2 left-2 rounded px-1.5 py-0.5 font-mono text-[11px]"
                      style={{ background: 'rgba(21,13,5,0.8)', color: SCENE_INK }}
                    >
                      {l.original}
                    </span>
                    <span
                      className="pointer-events-none absolute top-2 right-2 rounded px-1.5 py-0.5 font-mono text-[11px]"
                      style={{ background: 'rgba(21,13,5,0.8)', color: AMBER }}
                    >
                      {l.build}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.5}
                      value={pos}
                      onChange={(e) => setPos(Number(e.target.value))}
                      aria-label={l.sliderLabel}
                      className="absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0"
                      style={{ touchAction: 'pan-y' }}
                    />
                  </>
                )}
                {!shot.build && (
                  <span
                    className="pointer-events-none absolute top-2 left-2 rounded px-1.5 py-0.5 font-mono text-[11px]"
                    style={{ background: 'rgba(21,13,5,0.8)', color: SCENE_INK }}
                  >
                    {l.original}
                  </span>
                )}
              </div>
            ) : (
              <div
                className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center"
                style={{ borderColor: '#5a4630', color: SCENE_INK, maxWidth: DISPLAY_W[width] }}
              >
                <span className="font-mono text-xs" style={{ color: SCENE_DIM }}>
                  {l.noShot}
                </span>
                <span className="text-sm">{step.note[lang]}</span>
              </div>
            )}
          </div>
          {shot?.build && (
            <p className="text-muted m-0 text-center text-xs" aria-hidden="true">
              {l.dragHint}
            </p>
          )}
        </div>

        {/* 3. 통계 */}
        <div className="border-line bg-surface grid min-w-0 content-start gap-3 rounded-2xl border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-ink text-[15px] font-bold">{step.label[lang]}</span>
            <span className="border-line text-muted inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px]">
              <span aria-hidden="true">
                {step.kind === 'self' ? '○' : step.kind === 'check' ? '◆' : '·'}
              </span>
              {kindLabel}
            </span>
          </div>
          <p className="text-ink/80 m-0 text-sm leading-relaxed">{step.note[lang]}</p>

          <div>
            <div className="text-muted font-mono text-[11px] tracking-wider uppercase">
              {l.score}
            </div>
            <div className="text-ink text-5xl leading-none font-bold tabular-nums">
              {step.score === null ? '–' : fmt(step.score)}
              {step.score !== null && (
                <span
                  className="ml-2 align-middle font-mono text-xs font-semibold"
                  style={{ color: step.score >= THRESHOLD ? GREEN : 'var(--muted)' }}
                >
                  {step.score >= THRESHOLD ? '≥' : '<'} {THRESHOLD}
                </span>
              )}
            </div>
          </div>

          {pw && (
            <div className="grid gap-2.5">
              <div className="text-muted font-mono text-[11px] tracking-wider uppercase">
                {l.width} {width}
              </div>
              <Bar label={l.layout} value={pw.layout} />
              <Bar label={l.detail} value={pw.detail} />
              <Bar label={l.score} value={pw.score} />
              <div className="text-muted text-[11px]">| = {THRESHOLD}</div>
            </div>
          )}

          {step.pages && step.pages.length > 0 && (
            <div className="grid gap-1.5">
              <div className="text-muted font-mono text-[11px] tracking-wider uppercase">
                {l.pages}
              </div>
              {step.pages.map((p) => (
                <Bar key={p.path} label={p.path} value={p.score} />
              ))}
            </div>
          )}

          {(step.claims || step.unknowns !== null) && (
            <dl className="m-0 grid grid-cols-2 gap-2">
              {step.claims && (
                <div>
                  <dt className="text-muted font-mono text-[11px] tracking-wider uppercase">
                    {l.claims}
                  </dt>
                  <dd className="text-ink m-0 text-sm font-semibold tabular-nums">
                    {step.claims.passed}/{step.claims.total}
                  </dd>
                </div>
              )}
              {step.unknowns !== null && (
                <div>
                  <dt className="text-muted font-mono text-[11px] tracking-wider uppercase">
                    {l.unknowns}
                  </dt>
                  <dd className="text-ink m-0 text-sm font-semibold tabular-nums">
                    {step.unknowns}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>

      {/* 4. 점수 타임라인 */}
      <div
        className="border-line overflow-hidden rounded-2xl border"
        style={{ background: SCENE_BG }}
      >
        <svg
          viewBox={`0 0 ${TL.w} ${TL.h}`}
          role="img"
          aria-labelledby={tlTitleId}
          className="block h-auto w-full"
        >
          <title id={tlTitleId}>{l.timelineTitle}</title>
          <defs>
            <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={AMBER} stopOpacity={0.35} />
              <stop offset="1" stopColor={AMBER} stopOpacity={0} />
            </linearGradient>
          </defs>

          {[40, 50, 60, 70, 80, 90, 100].map((v) => (
            <g key={v}>
              <line
                x1={TL.l}
                x2={TL.r}
                y1={ys(v)}
                y2={ys(v)}
                stroke="#5a4630"
                strokeOpacity={0.4}
                strokeWidth={1}
              />
              <text
                x={TL.l - 8}
                y={ys(v) + 4}
                textAnchor="end"
                fill={SCENE_DIM}
                fontFamily={MONO}
                fontSize={11}
              >
                {v}
              </text>
            </g>
          ))}
          {Array.from({ length: Math.floor(xMax / tick) + 1 }, (_, i) => i * tick).map((m) => (
            <text
              key={m}
              x={xs(m)}
              y={TL.bottom + 18}
              textAnchor="middle"
              fill={SCENE_DIM}
              fontFamily={MONO}
              fontSize={11}
            >
              {m}
            </text>
          ))}
          <text
            x={TL.r}
            y={TL.bottom + 36}
            textAnchor="end"
            fill={SCENE_DIM}
            fontFamily={MONO}
            fontSize={11}
          >
            {l.xLabel}
          </text>
          <text x={TL.l} y={TL.bottom + 36} fill={SCENE_DIM} fontFamily={SANS} fontSize={11}>
            {l.yNote}
          </text>

          {/* 합격선 */}
          <line
            x1={TL.l}
            x2={TL.r}
            y1={ys(THRESHOLD)}
            y2={ys(THRESHOLD)}
            stroke={GREEN}
            strokeWidth={1.5}
            strokeDasharray="6 5"
          />
          <text
            x={TL.l + 6}
            y={ys(THRESHOLD) - 6}
            textAnchor="start"
            fill={GREEN}
            fontFamily={MONO}
            fontSize={11}
          >
            {l.threshold}
          </text>

          {/* 선택 가이드 */}
          <line
            x1={xs(step.minute)}
            x2={xs(step.minute)}
            y1={TL.top - 8}
            y2={TL.bottom}
            stroke={SCENE_INK}
            strokeOpacity={0.5}
            strokeWidth={1}
            strokeDasharray="2 3"
          />

          {areaPath && <path d={areaPath} fill={`url(#${areaId})`} />}
          {line.length > 1 && (
            <polyline
              points={line.join(' ')}
              fill="none"
              stroke={AMBER}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )}

          {scored.map(({ s, i }) => {
            const cx = xs(s.minute)
            const cy = ys(s.score as number)
            const on = i === idx
            const k = on ? 1.35 : 1
            return (
              <g
                key={s.id}
                ref={(el) => {
                  pointRefs.current[i] = el
                }}
                role="button"
                tabIndex={i === tabIdx ? 0 : -1}
                aria-pressed={on}
                aria-label={`${s.label[lang]}, ${s.minute}${l.minute}, ${l.score} ${fmt(s.score as number)}`}
                onClick={() => setSel(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSel(i)
                  } else onPointKey(e)
                }}
                className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
              >
                <circle cx={cx} cy={cy} r={16} fill="transparent" />
                <circle
                  className="ring"
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill="none"
                  stroke={SCENE_INK}
                  strokeWidth={2}
                  opacity={0}
                />
                {s.kind === 'check' ? (
                  <path
                    d={`M${cx},${cy - 8 * k} L${cx + 8 * k},${cy} L${cx},${cy + 8 * k} L${cx - 8 * k},${cy} Z`}
                    fill={AMBER}
                    stroke={on ? SCENE_INK : '#241708'}
                    strokeWidth={on ? 2 : 1.5}
                  />
                ) : (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={6 * k}
                    fill="#241708"
                    stroke={AMBER}
                    strokeWidth={on ? 3 : 2}
                  />
                )}
                {on && (
                  <text
                    x={cx}
                    y={cy - 16}
                    textAnchor="middle"
                    fill={SCENE_INK}
                    fontFamily={SANS}
                    fontSize={13}
                    fontWeight={700}
                  >
                    {fmt(s.score as number)}
                  </text>
                )}
              </g>
            )
          })}

          {/* 범례 */}
          <g transform={`translate(${TL.l + 12} 12)`} fontFamily={SANS} fontSize={11}>
            <circle cx={0} cy={0} r={5} fill="#241708" stroke={AMBER} strokeWidth={2} />
            <text x={10} y={4} fill={SCENE_INK}>
              {l.legendSelf}
            </text>
            {STEPS.some((s) => s.kind === 'check') && (
              <>
                <path d="M120,-6 L126,0 L120,6 L114,0 Z" fill={AMBER} />
                <text x={132} y={4} fill={SCENE_INK}>
                  {l.legendEngine}
                </text>
              </>
            )}
          </g>
        </svg>
      </div>

      <figcaption className="text-ink/75 text-[13.5px] leading-relaxed">
        <span className="text-ink font-semibold">{l.title}.</span> {l.caption}{' '}
        <span className="text-muted">
          {l.sourceLabel}: {l.sourceName}
        </span>
      </figcaption>

      <div className="sr-only">
        <table>
          <thead>
            <tr>
              <th>{l.srStep}</th>
              <th>{l.srKind}</th>
              <th>{l.srMinute}</th>
              <th>{l.srScore}</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s) => (
              <tr key={s.id}>
                <td>{s.label[lang]}</td>
                <td>
                  {s.kind === 'self'
                    ? l.selfCheck
                    : s.kind === 'check'
                      ? l.officialCheck
                      : l.kindStudy}
                </td>
                <td>{s.minute}</td>
                <td>{s.score === null ? '-' : fmt(s.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
