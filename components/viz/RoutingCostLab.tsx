'use client'

import { useId, useState } from 'react'

/**
 * 라우팅 비용을 직접 바꿔 보는 설명용 모형.
 * 비용 = (가격 + 대기 시간 x 1초의 값) / 성공률. 세 제공자는 가상이며 OpenRouter의 실제 식이 아니다.
 */

type Lang = 'en' | 'ko'

const PROVIDERS = [
  { key: 'cheap', price: 1.0, wait: 6, fail: 10 },
  { key: 'mid', price: 1.3, wait: 3, fail: 2 },
  { key: 'fast', price: 2.2, wait: 1.2, fail: 1 },
] as const

const AXIS_MAX = 5

const T = {
  ko: {
    names: { cheap: '저가', mid: '균형', fast: '고속' },
    seg: { price: '가격', wait: '기다리는 비용', retry: '실패 후 재시도' },
    wait: '1초를 기다리는 비용',
    fail: '저가 제공자의 실패율',
    best: '선택',
    spec: (w: number, f: number) => `${w}초, 실패 ${f}%`,
    verdict: {
      cheap: '저가 제공자가 유리합니다. 기다림과 실패까지 더해도 가격 차이를 뒤집지 못합니다.',
      mid: '균형 제공자가 유리합니다. 가격은 두 번째지만 대기와 실패까지 더하면 가장 쌉니다.',
      fast: '고속 제공자가 유리합니다. 빨라서 아낀 대기 비용이 가격 차이보다 큽니다.',
    },
    title: '가장 싼 제공자가 밀려나는 순간.',
    caption:
      '두 슬라이더를 움직여 보세요. (가격 + 대기 시간 × 1초의 비용) ÷ 성공률로 계산한 설명용 모형이며, 가상의 제공자 세 곳을 비교합니다. 실제 라우터는 실패에 더 큰 벌점을 줍니다. 공식 문서의 예시에서는 오류율이 1%면 비용을 약 8% 높게 봅니다.',
  },
  en: {
    names: { cheap: 'Budget', mid: 'Balanced', fast: 'Fast' },
    seg: { price: 'Price', wait: 'Waiting', retry: 'Retries after failure' },
    wait: 'Cost of waiting one second',
    fail: 'Budget provider failure rate',
    best: 'Pick',
    spec: (w: number, f: number) => `${w}s, ${f}% fail`,
    verdict: {
      cheap: 'Budget wins. Even with waiting and failures added, its price lead holds.',
      mid: 'Balanced wins. It is second on price, but cheapest once waiting and failures are added.',
      fast: 'Fast wins. The waiting it saves is worth more than its higher price.',
    },
    title: 'When the cheapest provider loses.',
    caption:
      'Move the two sliders. This is an explanatory model with three made-up providers: (price + waiting time × cost per second) ÷ success rate. The real router penalizes failures more heavily: in an example from its docs, a 1% error rate raises the cost by about 8%.',
  },
} as const

export default function RoutingCostLab({ lang = 'ko' }: { lang?: Lang }) {
  const l = T[lang]
  const id = useId()
  const [perSec, setPerSec] = useState(0.2)
  const [cheapFail, setCheapFail] = useState(10)

  const rows = PROVIDERS.map((p) => {
    const fail = p.key === 'cheap' ? cheapFail : p.fail
    const wait = p.wait * perSec
    const total = (p.price + wait) / (1 - fail / 100)
    return {
      key: p.key,
      sec: p.wait,
      fail,
      price: p.price,
      wait,
      retry: total - p.price - wait,
      total,
    }
  })
  const best = rows.reduce((a, b) => (b.total < a.total ? b : a))
  const pct = (v: number) => `${((v / AXIS_MAX) * 100).toFixed(2)}%`
  const segs = [
    { key: 'price', fill: 'bg-ink/70' },
    { key: 'wait', fill: 'bg-ink/30' },
    { key: 'retry', fill: 'bg-accent' },
  ] as const

  return (
    <figure className="my-8">
      <div className="border-line bg-surface rounded-2xl border p-4 sm:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
          <label htmlFor={`${id}-w`} className="text-[13px] font-semibold">
            <span className="flex justify-between gap-2">
              {l.wait}
              <span className="font-mono tabular-nums">{perSec.toFixed(2)}</span>
            </span>
            <input
              id={`${id}-w`}
              type="range"
              min={0}
              max={0.5}
              step={0.05}
              value={perSec}
              onChange={(e) => setPerSec(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>
          <label htmlFor={`${id}-f`} className="text-[13px] font-semibold">
            <span className="flex justify-between gap-2">
              {l.fail}
              <span className="font-mono tabular-nums">{cheapFail}%</span>
            </span>
            <input
              id={`${id}-f`}
              type="range"
              min={0}
              max={20}
              step={1}
              value={cheapFail}
              onChange={(e) => setCheapFail(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="text-ink/75 mt-5 mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
          {segs.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-2">
              <i className={`${s.fill} inline-block h-3 w-3 rounded-sm`} />
              {l.seg[s.key]}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {rows.map((r) => {
            const win = r.key === best.key
            return (
              <div
                key={r.key}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)_4.2rem] items-center gap-3 sm:grid-cols-[7.5rem_minmax(0,1fr)_5rem]"
              >
                <span className="text-sm leading-tight font-bold">
                  {l.names[r.key]}
                  <span className="text-ink/65 block text-[11px] font-normal">
                    {l.spec(r.sec, r.fail)}
                  </span>
                </span>
                <div className="flex h-6 gap-0.5">
                  {segs.map((s) => (
                    <div
                      key={s.key}
                      className={`${s.fill} h-full transition-[width] duration-200 last:rounded-r motion-reduce:transition-none`}
                      style={{ width: pct(r[s.key]) }}
                    />
                  ))}
                </div>
                <span className="text-right text-sm font-bold tabular-nums">
                  {r.total.toFixed(2)}
                  {win && (
                    <span className="bg-accent/15 ml-auto block w-fit rounded px-1.5 text-[11px] leading-snug whitespace-nowrap sm:ml-1.5 sm:inline-block">
                      {l.best}
                    </span>
                  )}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-4 text-sm" aria-live="polite">
          {l.verdict[best.key]}
        </div>
      </div>
      <figcaption className="text-ink/75 mt-3 text-[13.5px] leading-relaxed">
        <span className="text-ink font-semibold">{l.title}</span> {l.caption}
      </figcaption>
    </figure>
  )
}
