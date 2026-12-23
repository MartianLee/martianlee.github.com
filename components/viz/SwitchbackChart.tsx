type Lang = 'en' | 'ko'

/** OpenRouter 자체 실험(2026-10-28 공개)의 표. [변화율, 95% 구간 하한, 상한] 단위 % */
const ROWS = [
  { key: 'rate', v: -46, lo: -59, hi: -35, raw: '7.1% → 3.8%', good: true },
  { key: 'retry', v: -34, lo: -42, hi: -25, raw: '10.4% → 6.9%', good: true },
  { key: 'whole', v: -19.0, lo: -23.6, hi: -14.2, raw: '4.00 → 3.24 s', good: true },
  { key: 'ttft', v: -16.9, lo: -19.8, hi: -13.9, raw: '1,007 → 837 ms', good: true },
  { key: 'tput', v: 16.3, lo: 13.8, hi: 18.9, raw: '62.4 → 72.6 tok/s', good: true },
  { key: 'cost', v: 6.0, lo: 5.1, hi: 7.0, raw: '$1.25 → $1.32', good: false },
] as const

const T = {
  ko: {
    names: {
      rate: '429를 받은 요청의 비율',
      retry: '재시도한 요청의 비율',
      whole: '응답 완료 시간(중앙값)',
      ttft: '첫 토큰까지(중앙값)',
      tput: '처리 속도(중앙값)',
      cost: '요청 1,000건당 비용',
    },
    good: '좋아짐',
    bad: '나빠짐',
    title: '새 라우터에서 달라진 것.',
    caption:
      '점은 이전 라우터와 비교한 변화율이고 가로선은 95% 신뢰 구간입니다. 처리 속도는 늘어날수록 좋고 나머지는 줄어들수록 좋습니다. OpenRouter가 공개 가중치 모델 표본에서 일주일 동안 요청 2,400만 건으로 직접 측정해 공개한 값입니다.',
    source: '자료: How we rebuilt provider routing, 2026-10-28',
    cols: ['지표', '이전 → 이후', '변화율', '95% 구간'],
  },
  en: {
    names: {
      rate: 'Share of requests with a 429',
      retry: 'Share of requests retried',
      whole: 'Time to last token (p50)',
      ttft: 'Time to first token (p50)',
      tput: 'Throughput (p50)',
      cost: 'Cost of 1,000 requests',
    },
    good: 'Better',
    bad: 'Worse',
    title: 'What changed with the new router.',
    caption:
      'Dots show the change against the old router and lines show 95% confidence intervals. Higher is better for throughput, lower for everything else. OpenRouter took these measurements itself on a sample of open-weight models, over one week and 24 million requests.',
    source: 'Data: How we rebuilt provider routing, 2026-10-28',
    cols: ['Metric', 'Before → after', 'Change', '95% interval'],
  },
} as const

const MIN = -60
const MAX = 20
const x = (v: number) => `${(((v - MIN) / (MAX - MIN)) * 100).toFixed(2)}%`
const sign = (v: number) => `${v > 0 ? '+' : '−'}${Math.abs(v)}%`

export default function SwitchbackChart({ lang = 'ko' }: { lang?: Lang }) {
  const l = T[lang]
  const grid =
    'grid grid-cols-[minmax(0,1fr)_3.6rem] sm:grid-cols-[11.5rem_minmax(0,1fr)_3.6rem] gap-x-3'
  return (
    <figure className="my-8">
      <div className="border-line bg-surface rounded-2xl border p-4 sm:p-5">
        <div className="text-ink/75 mb-4 flex gap-5 text-xs">
          <span className="inline-flex items-center gap-2">
            <i className="bg-ink/70 inline-block h-2.5 w-2.5 rounded-full" />
            {l.good}
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="bg-accent inline-block h-2.5 w-2.5 rounded-full" />
            {l.bad}
          </span>
        </div>
        <div aria-hidden="true" className="flex flex-col gap-3 sm:gap-2">
          {ROWS.map((r) => (
            <div key={r.key} className={`${grid} items-center`}>
              <span className="col-span-2 text-[13px] leading-tight font-semibold sm:col-span-1">
                {l.names[r.key]}
                <span className="text-ink/65 ml-2 font-mono text-[11px] font-normal sm:ml-0 sm:block">
                  {r.raw}
                </span>
              </span>
              <div className="relative h-7">
                <div className="bg-line absolute inset-x-0 top-1/2 h-px" />
                <div className="bg-ink/40 absolute inset-y-0 w-px" style={{ left: x(0) }} />
                <div
                  className={`${r.good ? 'bg-ink/45' : 'bg-accent/60'} absolute top-1/2 h-0.5 -translate-y-1/2`}
                  style={{
                    left: x(r.lo),
                    width: `${(((r.hi - r.lo) / (MAX - MIN)) * 100).toFixed(2)}%`,
                  }}
                />
                <i
                  className={`${r.good ? 'bg-ink' : 'bg-accent'} absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full`}
                  style={{ left: x(r.v) }}
                />
              </div>
              <span className="text-right text-sm font-bold tabular-nums">{sign(r.v)}</span>
            </div>
          ))}
          <div className={grid}>
            <div className="hidden sm:block" />
            <div className="relative h-4">
              {[-60, -40, -20, 0, 20].map((v) => (
                <span
                  key={v}
                  className={`text-ink/65 absolute font-mono text-[11px] tabular-nums ${v === MIN ? '' : v === MAX ? '-translate-x-full' : '-translate-x-1/2'}`}
                  style={{ left: x(v) }}
                >
                  {v === 0 ? '0' : sign(v)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="text-ink/75 mt-3 text-[13.5px] leading-relaxed">
        <span className="text-ink font-semibold">{l.title}</span> {l.caption}{' '}
        <span className="text-muted">
          <a
            href="https://openrouter.ai/blog/announcements/how-we-rebuilt-provider-routing/"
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
            {ROWS.map((r) => (
              <tr key={r.key}>
                <td>{l.names[r.key]}</td>
                <td>{r.raw}</td>
                <td>{sign(r.v)}</td>
                <td>
                  {sign(r.lo)} ~ {sign(r.hi)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
