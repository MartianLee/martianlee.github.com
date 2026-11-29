// data/charts/craft-rebuild.ts
// RebuildLoop의 문구와 데이터.
//
// 출처: storytold/craft-anything 8356b96의 craft-anything-cli로 2026-11-29에 실행한
// Clean room 재구현(대상 https://martianlee.github.io/projects, 빌더 Claude Code).
// 점수는 build-activity.log와 craft.json의 checks에서, 스크린샷은 capture/와 checks/에서 가져왔다.
// 이미지는 각 화면 폭의 첫 화면만 잘라 webp로 줄였다.

export type Lang = 'en' | 'ko'
export type Width = 1440 | 768 | 390
export type StepKind = 'study' | 'self' | 'check'
export type Stage = 'study' | 'build' | 'check' | 'refine' | 'ready'

export const WIDTHS: Width[] = [1440, 768, 390]
export const THRESHOLD = 90

export interface WidthScore {
  /** 16px 타일 평균 색 일치 비율, 0..100 */
  layout: number
  /** 밝기 SSIM, 0..100 */
  detail: number
  /** (layout + detail) / 2 */
  score: number
}

export interface Shot {
  original: string
  build: string | null
  /** 원본과 다른 16px 타일을 칠한 투명 PNG/WebP. 없으면 null */
  diff: string | null
}

export interface Step {
  id: string
  kind: StepKind
  /** 빌드 시작부터 지난 분 */
  minute: number
  /** 이 단계가 강조하는 루프 단계 */
  stage: Stage
  /** 사이트 전체 유사도 0..100, Study는 null */
  score: number | null
  claims: { passed: number; total: number } | null
  unknowns: number | null
  perWidth: Partial<Record<Width, WidthScore>> | null
  shots: Partial<Record<Width, Shot>> | null
  /** 페이지별 점수(선택). 있으면 통계 패널에 표시 */
  pages?: { path: string; score: number }[]
  label: Record<Lang, string>
  note: Record<Lang, string>
}

const IMG = '/static/images/craft-anything/rebuild'

function shots(id: string): Step['shots'] {
  const make = (w: Width): Shot => ({
    original: `${IMG}/study-${w}-orig.webp`,
    build: `${IMG}/${id}-${w}-build.webp`,
    diff: `${IMG}/${id}-${w}-diff.webp`,
  })
  return { 1440: make(1440), 768: make(768), 390: make(390) }
}

function selfStep(
  n: number,
  minute: number,
  score: number,
  claims: number,
  shotSet: Step['shots'],
  note?: Step['note']
): Step {
  return {
    id: `self-${n}`,
    kind: 'self',
    minute,
    stage: n === 1 ? 'build' : 'refine',
    score,
    claims: { passed: claims, total: 20 },
    unknowns: null,
    perWidth: null,
    shots: shotSet,
    label: { en: `Self-check ${n}`, ko: `자체 검사 ${n}` },
    note: note ?? {
      en: 'The builder calls rebuild_check on its own build and keeps editing.',
      ko: '빌더가 자기 빌드에 rebuild_check를 불러 채점하고 계속 고칩니다.',
    },
  }
}

// 빌드 시작(13:45:56 UTC)부터 지난 분. 자체 검사는 매번 checks/round-0을 덮어쓰므로
// 스크린샷은 사본을 남긴 단계(1·5·7·8)에만 있다. 1단계는 첫 화면 1440px만 남았다.
// 엔진의 공식 채점 라운드는 실행을 중간에 멈춰서 돌지 않았다.
export const STEPS: Step[] = [
  {
    id: 'study',
    kind: 'study',
    minute: 0,
    stage: 'study',
    score: null,
    claims: null,
    unknowns: null,
    perWidth: null,
    shots: {
      1440: { original: `${IMG}/study-1440-orig.webp`, build: null, diff: null },
      768: { original: `${IMG}/study-768-orig.webp`, build: null, diff: null },
      390: { original: `${IMG}/study-390-orig.webp`, build: null, diff: null },
    },
    label: { en: 'Study', ko: 'Study' },
    note: {
      en: 'The engine photographs the page at three widths, plus four more pages (/posts, /kb, /about, /projects/hanji).',
      ko: '엔진이 페이지를 세 가지 폭으로 찍고, 다른 페이지 4개(/posts, /kb, /about, /projects/hanji)도 함께 찍습니다.',
    },
  },
  selfStep(
    1,
    11.5,
    54,
    17,
    {
      1440: {
        original: `${IMG}/study-1440-orig.webp`,
        build: `${IMG}/self1-1440-build.webp`,
        diff: `${IMG}/self1-1440-diff.webp`,
      },
    },
    {
      en: 'The first version. Its first screen already matches; the score is low because the other four pages are still missing.',
      ko: '첫 버전입니다. 첫 화면은 이미 거의 같고, 점수가 낮은 것은 다른 페이지 4개가 아직 없어서입니다.',
    }
  ),
  selfStep(2, 22.7, 79, 20, null),
  selfStep(3, 27.2, 83, 20, null),
  selfStep(4, 30.1, 84, 20, null),
  selfStep(5, 31.9, 86, 20, shots('self5')),
  selfStep(6, 33.7, 86, 20, null),
  selfStep(7, 35.1, 88, 20, shots('self7')),
  selfStep(8, 36.6, 90, 20, shots('self8'), {
    en: "The builder reaches 90. The engine's own check rounds would come next; I stopped the run here.",
    ko: '빌더가 90에 닿았습니다. 다음은 엔진의 공식 채점 라운드지만, 실행은 여기서 멈췄습니다.',
  }),
]

export const t = {
  en: {
    title: 'One real rebuild, step by step',
    caption:
      "The builder (Claude Code) graded its own Clean room rebuild of this blog's /projects page eight times in 37 minutes. Pick a step to compare the original and the build at each width; the orange squares mark 16px tiles whose colour differs.",
    sourceLabel: 'Source',
    sourceName: 'craft-anything-cli rebuild, 2026-11-29',
    stages: { study: 'Study', build: 'Build', check: 'Check', refine: 'Refine', ready: 'Ready' },
    original: 'Original',
    build: 'Build',
    diffTiles: 'Mismatched tiles',
    threshold: 'good_enough 90',
    score: 'Similarity',
    layout: 'Layout (16px tiles)',
    detail: 'Detail (SSIM)',
    claims: 'Claims',
    unknowns: 'Unknowns',
    selfCheck: 'Builder self-check',
    officialCheck: 'Engine check',
    width: 'Width',
    minute: 'min',
    dragHint: 'Drag to compare',
    noShot: 'No screenshot kept for this step',
    figLabel: 'Interactive view of one rebuild: loop, score timeline, and screenshot comparison',
    railTitle: 'The rebuild loop: Study, Build, Check, Refine, Ready',
    timelineTitle: 'Similarity score over time, with the 90 pass bar',
    stepsLabel: 'Steps',
    compareLabel: 'Screenshot comparison',
    sliderLabel: 'Comparison divider position',
    yNote: 'Vertical axis starts at 40',
    xLabel: 'minutes',
    legendSelf: 'Self-check',
    legendEngine: 'Engine check',
    pages: 'Pages',
    srStep: 'Step',
    srKind: 'Type',
    srScore: 'Score',
    srMinute: 'Minute',
    kindStudy: 'Study',
  },
  ko: {
    title: '실제 재구현 한 번을 단계별로',
    caption:
      '이 블로그의 /projects 페이지를 Clean room으로 재구현하면서 빌더(Claude Code)가 37분 동안 스스로 채점한 여덟 번의 기록입니다. 단계를 고르면 폭별로 원본과 빌드를 비교할 수 있고, 주황색 칸은 평균 색이 다른 16px 타일입니다.',
    sourceLabel: '출처',
    sourceName: 'craft-anything-cli rebuild, 2026-11-29',
    stages: { study: 'Study', build: 'Build', check: 'Check', refine: 'Refine', ready: 'Ready' },
    original: '원본',
    build: '빌드',
    diffTiles: '다른 타일',
    threshold: 'good_enough 90',
    score: '유사도',
    layout: '레이아웃(16px 타일)',
    detail: '디테일(SSIM)',
    claims: 'Claim',
    unknowns: '미확인',
    selfCheck: '빌더 자체 검사',
    officialCheck: '엔진 채점',
    width: '화면 폭',
    minute: '분',
    dragHint: '드래그해서 비교',
    noShot: '이 단계의 스크린샷은 남지 않았습니다',
    figLabel: '재구현 한 번의 루프, 점수 타임라인, 스크린샷 비교를 보여주는 인터랙티브 도표',
    railTitle: '재구현 루프: Study, Build, Check, Refine, Ready',
    timelineTitle: '시간에 따른 유사도 점수와 90점 합격선',
    stepsLabel: '단계',
    compareLabel: '스크린샷 비교',
    sliderLabel: '비교 분할선 위치',
    yNote: '세로축은 40부터 시작합니다',
    xLabel: '분',
    legendSelf: '자체 검사',
    legendEngine: '엔진 채점',
    pages: '페이지',
    srStep: '단계',
    srKind: '종류',
    srScore: '점수',
    srMinute: '분',
    kindStudy: '관찰',
  },
} as const
