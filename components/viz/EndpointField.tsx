'use client'

import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { endpoints, type EndpointRow } from '@/data/charts/openrouter-endpoints'

/**
 * 모델 하나를 서비스하는 엔드포인트 71개를 점으로 찍는다.
 * x = 가격(로그), 행 = 공개한 양자화 수준. 조건을 켜면 남는 점과 요청 본문이 함께 바뀐다.
 */

type Lang = 'en' | 'ko'
type Mode = 'request' | 'input'
type FilterKey = 'long' | 'fp8' | 'std' | 'zdr'

/** 라우팅 문서의 예시와 같은 요청: 새 입력 4만, 캐시 입력 6만, 출력 4천 토큰 */
const REQ = { fresh: 40_000, cached: 60_000, out: 4_000 }
const OFFICIAL = 'deepseek'

interface Item {
  provider: string
  tag: string
  input: number
  cost: number
  quant: EndpointRow[5]
  maxOut: number
  tier: EndpointRow[7]
  zdr: boolean
}

const ITEMS: Item[] = endpoints.map(
  ([provider, tag, input, cache, out, quant, maxOut, tier, zdr]) => ({
    provider,
    tag,
    input,
    cost: (REQ.fresh * input + REQ.cached * cache + REQ.out * out) / 1000,
    quant,
    maxOut,
    tier,
    zdr,
  })
)

const PASS: Record<FilterKey, (i: Item) => boolean> = {
  long: (i) => i.maxOut >= 131_072,
  fp8: (i) => i.quant === 'fp8',
  std: (i) => i.tier === null,
  zdr: (i) => i.zdr,
}
const KEYS: FilterKey[] = ['long', 'fp8', 'std', 'zdr']

const ROWS = [
  { key: 'fp8', has: (i: Item) => i.quant === 'fp8' },
  { key: 'fp4', has: (i: Item) => i.quant === 'fp4' || i.quant === 'mxfp4' },
  { key: 'unknown', has: (i: Item) => i.quant === 'unknown' },
] as const

const AXIS: Record<Mode, { min: number; max: number; ticks: number[] }> = {
  request: { min: 1, max: 70, ticks: [1, 3, 10, 30] },
  input: { min: 0.015, max: 1.1, ticks: [0.02, 0.1, 0.3, 1] },
}
const LANE = 13
const GAP = 4.4 // 같은 줄에서 두 점 사이의 최소 간격(%)

const T = {
  ko: {
    modes: { request: '요청 1,000건당 비용', input: '입력 단가' },
    modeLabel: '가로축',
    filterLabel: '조건',
    filters: {
      long: '최대 출력 13만 토큰 이상',
      fp8: '양자화 fp8',
      std: '표준 등급만',
      zdr: 'ZDR 엔드포인트만',
    },
    rows: { fp8: 'fp8', fp4: 'fp4 계열', unknown: '미공개' },
    remain: (n: number) => `71개 중 ${n}개가 조건에 맞습니다`,
    official: 'DeepSeek 공식',
    body: '요청 본문에 더할 내용',
    none: '조건 없음: 기본 요청의 후보는 70개입니다. 나머지 1개(ultrafast)는 따로 지정해야 합니다',
    zdrNote:
      "Enterprise가 아닌 계정에서는 이 설정만으로 Safety Retention 등급이 빠지지 않습니다. 계정에서 'ZDR only'를 골라야 합니다.",
    detail: { in: '입력', req: '요청 1,000건', out: '최대 출력', tier: '등급', std: '표준' },
    title: '모델 이름은 하나, 엔드포인트는 71개.',
    caption:
      '점 하나가 deepseek-v4.1-flash-1214를 서비스하는 엔드포인트 하나이고 주황색 점은 DeepSeek 공식입니다. 행은 제공자가 공개한 양자화 수준입니다(fp8은 8비트, fp4는 4비트). 오른쪽으로 갈수록 비싸며 가로축은 로그 눈금입니다. 조건을 켜거나 점을 눌러 보세요. 요청 비용은 새 입력 4만, 캐시 입력 6만, 출력 4천 토큰을 기준으로 계산했습니다.',
    source: '자료: OpenRouter 모델 엔드포인트 API, 2026-12-23 19:52 UTC',
    cols: ['엔드포인트', '입력($/100만)', '요청 1,000건($)', '양자화', '최대 출력', '등급', 'ZDR'],
  },
  en: {
    modes: { request: 'Cost of 1,000 requests', input: 'Input price' },
    modeLabel: 'Axis',
    filterLabel: 'Require',
    filters: {
      long: 'Max output 131K+',
      fp8: 'Declared fp8',
      std: 'Standard tier only',
      zdr: 'ZDR endpoints only',
    },
    rows: { fp8: 'fp8', fp4: 'fp4 family', unknown: 'Undisclosed' },
    remain: (n: number) => `${n} of 71 endpoints qualify`,
    official: 'DeepSeek itself',
    body: 'What to add to the request body',
    none: 'No conditions: a default request can reach 70. The other one (ultrafast) must be requested explicitly',
    zdrNote:
      'Outside enterprise accounts, this alone does not exclude the Safety Retention tier. Choose "ZDR only" in your account settings.',
    detail: {
      in: 'input',
      req: '1,000 requests',
      out: 'max output',
      tier: 'tier',
      std: 'standard',
    },
    title: 'One model name, 71 endpoints.',
    caption:
      'Each dot is one endpoint serving deepseek-v4.1-flash-1214, and the orange one is DeepSeek itself. Rows show the quantization each provider declares (fp8 is 8-bit, fp4 is 4-bit). Further right costs more, on a log scale. Turn on a condition or select a dot. Request cost assumes 40K fresh input tokens, 60K cached input tokens and 4K output tokens.',
    source: 'Data: OpenRouter model endpoints API, 2026-12-23 19:52 UTC',
    cols: [
      'Endpoint',
      'Input ($/M)',
      '1,000 requests ($)',
      'Quantization',
      'Max output',
      'Tier',
      'ZDR',
    ],
  },
} as const

const valueOf = (i: Item, m: Mode) => (m === 'request' ? i.cost : i.input)
// 서버와 브라우저의 style 문자열이 같도록 소수 둘째 자리로 맞춘다(hydration 불일치 방지).
const xOf = (v: number, m: Mode) =>
  Number(((Math.log(v / AXIS[m].min) / Math.log(AXIS[m].max / AXIS[m].min)) * 100).toFixed(2))

/** 겹치는 점을 위로 쌓는다. */
function layout(m: Mode) {
  const pos = new Map<string, { x: number; lane: number }>()
  const lanes = ROWS.map((row) => {
    const last: number[] = []
    ITEMS.filter(row.has)
      .sort((a, b) => valueOf(a, m) - valueOf(b, m))
      .forEach((i) => {
        const x = xOf(valueOf(i, m), m)
        let lane = last.findIndex((p) => x - p >= GAP)
        if (lane < 0) lane = last.length
        last[lane] = x
        pos.set(i.tag, { x, lane })
      })
    return last.length
  })
  return { pos, lanes }
}
const LAYOUT: Record<Mode, ReturnType<typeof layout>> = {
  request: layout('request'),
  input: layout('input'),
}
const ROW_LANES = ROWS.map((_, r) => Math.max(LAYOUT.request.lanes[r], LAYOUT.input.lanes[r]))
const ORDER: Record<Mode, string[]> = {
  request: [...ITEMS].sort((a, b) => a.cost - b.cost).map((i) => i.tag),
  input: [...ITEMS].sort((a, b) => a.input - b.input).map((i) => i.tag),
}

const usd = (v: number) => `$${v < 1 ? Number(v.toFixed(3)) : v.toFixed(2)}`

function bodyLines(on: Set<FilterKey>) {
  const provider: string[] = []
  if (on.has('fp8')) provider.push('"quantizations": ["fp8"]')
  if (on.has('zdr')) provider.push('"zdr": true')
  const lines: string[] = []
  if (on.has('long')) lines.push('"max_tokens": 131072')
  if (on.has('std')) lines.push('"service_tier": "default"')
  if (provider.length) lines.push(`"provider": { ${provider.join(', ')} }`)
  return lines.join(',\n')
}

export default function EndpointField({ lang = 'ko' }: { lang?: Lang }) {
  const l = T[lang]
  const [mode, setMode] = useState<Mode>('request')
  const [on, setOn] = useState<Set<FilterKey>>(new Set())
  const [sel, setSel] = useState(OFFICIAL)
  const dots = useRef(new Map<string, HTMLButtonElement>())

  const kept = useMemo(
    () =>
      new Set(ITEMS.filter((i) => KEYS.every((k) => !on.has(k) || PASS[k](i))).map((i) => i.tag)),
    [on]
  )
  const item = ITEMS.find((i) => i.tag === sel) ?? ITEMS[0]
  const { pos } = LAYOUT[mode]
  const body = bodyLines(on)

  const toggle = (k: FilterKey) =>
    setOn((prev) => {
      const next = new Set(prev)
      if (!next.delete(k)) next.add(k)
      return next
    })

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const order = ORDER[mode]
    const next = order[Math.max(0, Math.min(order.length - 1, order.indexOf(sel) + dir))]
    setSel(next)
    dots.current.get(next)?.focus()
  }

  const pill = (active: boolean) =>
    `focus-visible:outline-accent cursor-pointer rounded-full border px-3 py-1 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${
      active ? 'border-accent bg-accent/15 text-ink' : 'border-line text-ink/75'
    }`

  return (
    <figure className="my-8">
      <div className="border-line bg-surface rounded-2xl border p-4 sm:p-5">
        <div className="flex flex-col gap-2.5">
          <div role="group" aria-label={l.modeLabel} className="flex flex-wrap items-center gap-2">
            <span className="text-ink/75 w-12 text-xs">{l.modeLabel}</span>
            {(['request', 'input'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={pill(mode === m)}
              >
                {l.modes[m]}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label={l.filterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-ink/75 w-12 text-xs">{l.filterLabel}</span>
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={on.has(k)}
                onClick={() => toggle(k)}
                className={pill(on.has(k))}
              >
                {l.filters[k]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 text-sm font-bold" aria-live="polite">
          {l.remain(kept.size)}
        </div>

        <div className="mt-3">
          {ROWS.map((row, r) => (
            <div
              key={row.key}
              className="border-line grid grid-cols-[4.2rem_minmax(0,1fr)] items-end gap-2 border-b sm:grid-cols-[5.5rem_minmax(0,1fr)]"
            >
              <span className="pb-1.5 text-xs leading-tight font-semibold">
                {l.rows[row.key]}
                <span className="text-ink/60 block font-mono font-normal tabular-nums">
                  {ITEMS.filter((i) => row.has(i) && kept.has(i.tag)).length}/
                  {ITEMS.filter(row.has).length}
                </span>
              </span>
              <div
                className="relative mx-2"
                style={{ height: Math.max(ROW_LANES[r] * LANE + 14, 40) }}
              >
                {ITEMS.filter(row.has).map((i) => {
                  const p = pos.get(i.tag)!
                  const isSel = i.tag === sel
                  const official = i.tag === OFFICIAL
                  return (
                    <button
                      key={i.tag}
                      ref={(el) => {
                        if (el) dots.current.set(i.tag, el)
                        else dots.current.delete(i.tag)
                      }}
                      type="button"
                      tabIndex={isSel ? 0 : -1}
                      aria-pressed={isSel}
                      aria-label={`${i.tag}, ${usd(valueOf(i, mode))}`}
                      onClick={() => setSel(i.tag)}
                      onMouseEnter={() => setSel(i.tag)}
                      onKeyDown={onKey}
                      className="focus-visible:outline-accent absolute flex h-3.5 w-3.5 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full transition-[left,bottom,opacity] duration-500 focus-visible:outline-2 motion-reduce:transition-none"
                      style={{
                        left: `${p.x}%`,
                        bottom: p.lane * LANE + 5,
                        opacity: kept.has(i.tag) ? 1 : 0.16,
                      }}
                    >
                      <i
                        className={`block h-2.5 w-2.5 rounded-full ${official ? 'bg-accent' : 'bg-ink/65'} ${
                          isSel ? 'ring-accent ring-offset-surface ring-2 ring-offset-2' : ''
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-[4.2rem_minmax(0,1fr)] gap-2 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
            <div />
            <div className="relative mx-2 h-5">
              {AXIS[mode].ticks.map((v) => (
                <span
                  key={v}
                  className="text-ink/65 absolute top-1 -translate-x-1/2 font-mono text-[11px] tabular-nums"
                  style={{ left: `${xOf(v, mode)}%` }}
                >
                  ${v}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
          <div className="border-line rounded-lg border p-3 text-xs leading-relaxed">
            <div className="flex items-center gap-2 font-mono text-[13px] font-bold">
              <i
                className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${item.tag === OFFICIAL ? 'bg-accent' : 'bg-ink/65'}`}
              />
              <span className="truncate">{item.tag === OFFICIAL ? l.official : item.tag}</span>
            </div>
            <div className="text-ink/80 mt-1.5 tabular-nums">
              {l.detail.req} {usd(item.cost)} · {l.detail.in} {usd(item.input)}/M
              <br />
              {l.detail.out} {item.maxOut.toLocaleString('en-US')} · {l.detail.tier}{' '}
              {item.tier ?? l.detail.std} · ZDR {item.zdr ? '○' : '×'}
            </div>
          </div>
          <div className="border-line rounded-lg border p-3 text-xs">
            <div className="text-ink/75">{l.body}</div>
            {body ? (
              <code className="mt-1.5 block bg-transparent p-0 font-mono text-[12px] leading-relaxed break-words whitespace-pre-wrap">
                {body}
              </code>
            ) : (
              <div className="mt-1.5">{l.none}</div>
            )}
            {on.has('zdr') && <div className="mt-2 leading-relaxed">{l.zdrNote}</div>}
          </div>
        </div>
      </div>

      <figcaption className="text-ink/75 mt-3 text-[13.5px] leading-relaxed">
        <span className="text-ink font-semibold">{l.title}</span> {l.caption}{' '}
        <span className="text-muted">
          <a
            href="https://openrouter.ai/api/v1/models/deepseek/deepseek-v4.1-flash-1214/endpoints"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {l.source}
          </a>
        </span>
      </figcaption>

      <div className="sr-only">
        <table>
          <thead>
            <tr>
              {l.cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((i) => (
              <tr key={i.tag}>
                <td>{i.tag}</td>
                <td>{i.input}</td>
                <td>{i.cost.toFixed(2)}</td>
                <td>{i.quant === 'unknown' ? l.rows.unknown : i.quant}</td>
                <td>{i.maxOut}</td>
                <td>{i.tier ?? l.detail.std}</td>
                <td>{i.zdr ? '○' : '×'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
