type Lang = 'en' | 'ko'

/** 2026-02-17 장애(UTC). 실패율은 OpenRouter 사후 보고서의 근사값이다. */
const START = 20 // 5:20
const END = 70 // 6:10
const PHASES = [
  { key: 'cut', from: 27, to: 40, lo: 20, hi: 20, fill: 'bg-accent/45' },
  { key: 'herd', from: 40, to: 65, lo: 80, hi: 90, fill: 'bg-accent' },
] as const
const TICKS = [
  { at: 27, label: '5:27' },
  { at: 40, label: '5:40' },
  { at: 65, label: '6:05' },
]

const T = {
  ko: {
    rate: { cut: '약 20% 실패', herd: '80~90% 실패' },
    y: 'API 요청 실패율',
    steps: [
      [
        '5:27',
        '캐시가 끊김',
        'API 키를 확인하는 외부 캐시가 멈춰 일부 요청이 500 오류로 실패합니다.',
      ],
      [
        '5:40',
        '캐시가 빈 채로 돌아옴',
        '캐시에 키 정보가 없어 모든 확인이 데이터베이스로 몰리고 제한 시간을 넘깁니다. 사용자에게는 401 "User not found"로 보입니다.',
      ],
      ['6:05', '복구', '캐시가 다시 채워집니다. 이틀 뒤 같은 장애가 35분 동안 반복됩니다.'],
    ],
    title: '2026년 2월 17일, 38분.',
    caption:
      '모델 제공자가 정상이어도 OpenRouter를 거치는 요청은 이만큼 실패했습니다. 막대 높이는 보고서에 적힌 근사값이며 시각은 UTC입니다.',
    source: '자료: OpenRouter 장애 보고서, 2026-02-20',
  },
  en: {
    rate: { cut: 'about 20% failed', herd: '80–90% failed' },
    y: 'API request failure rate',
    steps: [
      [
        '5:27',
        'The cache drops',
        'An external cache used to check API keys stops, and some requests fail with 500 errors.',
      ],
      [
        '5:40',
        'It comes back empty',
        'Every key check lands on the database and times out. Users see 401 "User not found".',
      ],
      [
        '6:05',
        'Recovery',
        'The cache refills. Two days later the same failure repeats for 35 minutes.',
      ],
    ],
    title: 'February 17, 2026: 38 minutes.',
    caption:
      'Requests through OpenRouter failed at these rates even when the model provider was healthy. Bar heights are the approximate figures from the report. Times are UTC.',
    source: 'Data: OpenRouter outage report, 2026-02-20',
  },
} as const

const x = (m: number) => `${((m - START) / (END - START)) * 100}%`
const w = (a: number, b: number) => `${((b - a) / (END - START)) * 100}%`

export default function OutageStrip({ lang = 'ko' }: { lang?: Lang }) {
  const l = T[lang]
  return (
    <figure className="my-8">
      <div className="border-line bg-surface rounded-2xl border p-4 sm:p-5">
        <div className="text-ink/75 mb-2 text-xs">{l.y}</div>
        <div className="border-ink/40 relative h-36 border-b">
          {[50, 100].map((v) => (
            <div
              key={v}
              className="border-line absolute inset-x-0 border-t"
              style={{ bottom: `${v}%` }}
            >
              <span className="text-ink/65 absolute top-0.5 left-0 font-mono text-[11px]">
                {v}%
              </span>
            </div>
          ))}
          {PHASES.map((p) => (
            <div
              key={p.key}
              className="absolute bottom-0"
              style={{ left: x(p.from), width: w(p.from, p.to), height: `${p.hi}%` }}
            >
              <div className={`${p.fill} mr-0.5 h-full rounded-t`} />
              <span
                className={`absolute left-0 text-xs leading-tight font-bold ${p.key === 'herd' ? 'top-2 px-2 text-white' : 'bottom-full mb-1'}`}
              >
                {l.rate[p.key]}
              </span>
            </div>
          ))}
        </div>
        <div className="relative h-5">
          {TICKS.map((t) => (
            <span
              key={t.label}
              className="text-ink/65 absolute top-1 -translate-x-1/2 font-mono text-[11px] tabular-nums"
              style={{ left: x(t.at) }}
            >
              {t.label}
            </span>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
          {l.steps.map(([time, head, text]) => (
            <div key={time} className="border-line border-t pt-2 text-[13px] leading-relaxed">
              <span className="text-ink/65 font-mono text-[11px]">{time}</span>
              <div className="font-bold">{head}</div>
              <div className="text-ink/80">{text}</div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="text-ink/75 mt-3 text-[13.5px] leading-relaxed">
        <span className="text-ink font-semibold">{l.title}</span> {l.caption}{' '}
        <span className="text-muted">
          <a
            href="https://openrouter.ai/blog/announcements/openrouter-outages-on-february-17-and-19-2026/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {l.source}
          </a>
        </span>
      </figcaption>
    </figure>
  )
}
