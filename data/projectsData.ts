export const ORB_KEYS = [
  'hanji',
  'munch',
  'cheer',
  'fish',
  'invaders',
  'shoulder',
  'defense',
  'gukbap',
  'tracker',
  'sontab',
  'animal',
  'stadium',
] as const
export type OrbKey = (typeof ORB_KEYS)[number]

export interface Project {
  title: string
  slug: string
  kind: string
  kindKo?: string
  description: string
  descriptionKo?: string
  /** One line for the home and the projects list. The long `description` stays on the detail page. */
  summary: string
  summaryKo: string
  orb: OrbKey
  category: 'game' | 'non-game'
  href?: string
  imgSrc?: string
  techStack?: string[]
  workflow?: string[]
  aiTools?: string[]
  github?: string
  demo?: string
  /** Set on the few projects shown large on the home and /projects: up to three facts, EN and KO. The rest get one line each. */
  highlight?: { points: string[]; pointsKo: string[] }
}

// Highlights first, then the rest in the order the lists show them.
const projectsData: Project[] = [
  {
    title: 'Hanji.md',
    slug: 'hanji',
    kind: 'macOS App',
    kindKo: 'macOS 앱',
    description:
      'A native macOS markdown editor for plain-file vaults, built on SwiftUI and TextKit 2 with a Swift extension SDK. Incremental Live Preview keeps a keystroke in a 4,000-line note at about 15 ms, with performance budgets checked in CI. Local-first, MIT licensed.',
    descriptionKo:
      '마크다운 파일 폴더(vault)를 여는 네이티브 macOS 에디터입니다. SwiftUI와 TextKit 2로 만들었고 Swift 확장 SDK를 제공합니다. 증분 Live Preview 덕분에 4,000줄 문서에서도 키 입력이 약 15ms에 반영됩니다. 이 지연 시간은 CI에서 매번 테스트합니다. 로컬 우선, MIT 라이선스입니다.',
    summary:
      'A native macOS markdown editor for plain-file vaults, built with SwiftUI and TextKit 2.',
    summaryKo: 'SwiftUI와 TextKit 2로 만든, 마크다운 파일 폴더용 네이티브 macOS 에디터입니다.',
    orb: 'hanji',
    category: 'non-game',
    techStack: [
      'Swift',
      'SwiftUI',
      'TextKit 2',
      'AppKit',
      'GRDB (SQLite FTS)',
      'Swift Package Manager',
    ],
    workflow: [
      'GitHub Actions CI: swift run Checks + Perf Budgets',
      'Tag-Triggered Release Workflow',
    ],
    aiTools: ['Claude Code (Opus + Fable, Design Records in docs/)'],
    github: 'https://github.com/MartianLee/hanji',
    imgSrc: '/static/projects/hanji.png',
    highlight: {
      points: [
        'A keystroke in a 4,000-line note shows up in about 15 ms',
        'Performance budgets checked in CI',
        'A Swift SDK for extensions',
      ],
      pointsKo: [
        '4,000줄 문서에서도 키 입력 반영 약 15ms',
        '지연 시간을 CI에서 매번 테스트',
        'Swift 확장 SDK 제공',
      ],
    },
  },
  {
    title: 'Open Stadium View',
    slug: 'open-stadium-view',
    kind: 'Web App',
    kindKo: '웹 앱',
    description:
      'Pick a seat in a 3D stadium and see the field from eye level. It covers 17 real venues, from Anfield to Jamsil Baseball Stadium, modeled from public information, and you can change the time, weather and how full the stands are. Each venue has a research document that marks every value as confirmed, calculated or estimated. The models are simplified, so the real view may differ.',
    descriptionKo:
      '3D 경기장에서 좌석을 고르면 그 자리의 눈높이에서 경기장이 어떻게 보이는지 보여 주는 웹 앱입니다. 안필드부터 잠실야구장까지 실제 경기장 17곳을 공개된 자료로 모델링했고, 시간대와 날씨, 관중이 찬 정도를 바꿔 볼 수 있습니다. 경기장마다 조사 문서를 두고 수치 하나하나를 확인·계산·추정으로 구분해 적었습니다. 단순화한 모델이라 실제 시야와는 다를 수 있습니다.',
    summary: 'Pick a stadium seat and see the field from eye level, across 17 real venues in 3D.',
    summaryKo: '경기장 좌석을 고르면 그 자리에서 보이는 시야를 3D로 보여 주는 웹 앱입니다.',
    orb: 'stadium',
    category: 'non-game',
    techStack: ['Three.js', 'React', 'TypeScript', 'Vite', 'Vitest'],
    workflow: ['GitHub Actions: Test + Build', 'GitHub Pages Auto Deploy'],
    aiTools: ['Claude Code (Opus 5.5 + 5.6, Ticket Queue)', 'Codex (Reviews)'],
    github: 'https://github.com/MartianLee/open-stadium-view',
    demo: 'https://martianlee.github.io/open-stadium-view/?stadium=anfield',
    imgSrc: '/static/projects/open-stadium-view.webp',
    highlight: {
      points: [
        'From Anfield to Jamsil Baseball Stadium, built from public information',
        'Every value marked as confirmed, calculated or estimated',
        'Change the time, the weather and how full the stands are',
      ],
      pointsKo: [
        '안필드부터 잠실야구장까지 실제 경기장 17곳',
        '수치마다 확인·계산·추정을 구분해 기록',
        '시간대·날씨·관중 밀도 조절',
      ],
    },
  },
  {
    title: 'Sit and Solve',
    slug: 'sit-and-solve',
    kind: 'Puzzle Game',
    kindKo: '퍼즐 게임',
    description:
      'A cozy logic puzzle for Android, published on Google Play as 동물쏙쏙. Read the clue cards and seat each animal on the right tile: the duck wants blue ground, the fox sits just left of the duck, the hedgehog needs empty tiles around it. Every new animal brings a new rule, across 100 levels that grow from 4×4 to 6×6 grids.',
    descriptionKo:
      "구글 플레이에 '동물쏙쏙'이라는 이름으로 출시한 안드로이드 논리 퍼즐 게임입니다. 단서 카드를 읽고 동물마다 맞는 칸에 앉혀 줍니다. 오리는 파랑 땅에, 여우는 오리 바로 왼쪽에, 고슴도치는 주변 칸을 비워 둬야 하는 식입니다. 새 동물이 올 때마다 규칙이 하나씩 늘어나고, 4×4부터 6×6까지 100개 레벨로 이어집니다.",
    summary: 'A cozy logic puzzle: read the clue cards and seat every animal on the right tile.',
    summaryKo: '단서 카드를 읽고 동물마다 맞는 자리에 앉히는 논리 퍼즐 게임입니다.',
    orb: 'animal',
    category: 'game',
    demo: 'https://play.google.com/store/apps/details?id=com.byulbyultech.sitandsolve',
    imgSrc: '/static/projects/sit-and-solve.webp',
  },
  {
    title: 'CheerCat',
    slug: 'cheercat',
    kind: 'Mobile App',
    kindKo: '모바일 앱',
    description:
      'A daily journaling app that builds the habit of praising yourself every day — a small ritual for a positive mindset.',
    descriptionKo:
      '매일 스스로를 칭찬하는 습관을 길러주는 일기 앱입니다. 긍정적인 마음가짐을 위한 작은 의식이죠.',
    summary: 'A daily journal for praising yourself, one small ritual at a time.',
    summaryKo: '매일 스스로를 칭찬하는 습관을 만드는 일기 앱입니다.',
    orb: 'cheer',
    category: 'non-game',
    techStack: ['React Native', 'Firebase', 'TypeScript'],
    demo: 'https://play.google.com/store/apps/details?id=com.teiroleema.cheercat3',
    imgSrc: '/static/projects/cheercat.png',
  },
  {
    title: 'Gukbap Tools',
    slug: 'gukbap-tools',
    kind: 'Web Service',
    kindKo: '웹 서비스',
    description:
      'A vibe-coded collection of 90+ free Korean web tools for office and everyday life — random pickers, roulette, ladder games, tournament brackets, timers, and calculators. No login, no install — just open and use.',
    descriptionKo:
      '바이브 코딩으로 만든 90개 이상의 무료 웹 도구 모음입니다. 랜덤 뽑기, 룰렛, 사다리 타기, 대진표, 타이머, 각종 계산기를 로그인·설치 없이 바로 쓸 수 있습니다.',
    summary: '90+ free Korean web tools for office and daily life. No login, no install.',
    summaryKo: '로그인과 설치 없이 바로 쓰는 무료 웹 도구 90여 개 모음입니다.',
    orb: 'gukbap',
    category: 'non-game',
    techStack: [
      'Next.js 16 (Static Export)',
      'TypeScript',
      'Tailwind CSS 4',
      'Vitest',
      'Cloudflare Pages',
    ],
    workflow: ['Static Export → Cloudflare Pages'],
    aiTools: ['Claude Code (Vibe-Coded Full Build, Custom add-tool Skill)'],
    demo: 'https://gukbap-tools.com/',
    imgSrc: '/static/projects/gukbap-tools.png',
  },
  {
    title: 'SonTab',
    slug: 'sontab',
    kind: 'Chrome Extension',
    kindKo: '크롬 확장 프로그램',
    description:
      'A lightweight, OneTab-style tab manager for Chrome. One click saves every tab in the window into a group and closes them — with catalog and by-domain views, search, starred tabs, OneTab import/export, and 5 languages. Local-only, no tracking, zero runtime dependencies.',
    descriptionKo:
      '가볍게 만든 OneTab 스타일의 크롬 탭 매니저입니다. 클릭 한 번으로 창의 모든 탭을 그룹으로 저장하고 닫아줍니다. 카탈로그·도메인별 보기, 검색, 별표 탭, OneTab 가져오기/내보내기, 5개 언어를 지원하며, 백엔드와 추적 없이 모든 데이터를 로컬에만 저장합니다.',
    summary: 'A lightweight OneTab-style tab manager for Chrome. Local-only, no tracking.',
    summaryKo: '로컬에만 저장하고 추적하지 않는 가벼운 OneTab 스타일 크롬 탭 매니저입니다.',
    orb: 'sontab',
    category: 'non-game',
    techStack: ['Svelte 5', 'TypeScript', 'Vite', 'Chrome Manifest V3', 'Vitest'],
    aiTools: ['Claude Code (Primary Build)'],
    demo: 'https://martianlee.github.io/sontab/',
    github: 'https://github.com/MartianLee/sontab',
    imgSrc: '/static/projects/sontab.png',
  },
  {
    title: 'Side Project Tracker',
    slug: 'side-project-tracker',
    kind: 'macOS App',
    kindKo: 'macOS 앱',
    description:
      'A macOS desktop app that tracks all your side projects in one window. For each GitHub repo it surfaces release stage, staleness detection, interest tags, and mood-matching, using the authenticated gh CLI and local git as data sources. Ships with an English/Korean UI.',
    descriptionKo:
      '모든 사이드 프로젝트를 한 창에서 추적하는 macOS 데스크톱 앱입니다. GitHub 레포별로 릴리스 단계, 방치 감지, 관심 태그, 무드 매칭을 인증된 gh CLI와 로컬 git을 데이터 소스로 제공합니다. 영어/한국어 UI를 지원합니다.',
    summary: "A macOS app that tracks every side project's stage and staleness in one window.",
    summaryKo: '모든 사이드 프로젝트의 단계와 방치 여부를 한 창에서 보여 주는 macOS 앱입니다.',
    orb: 'tracker',
    category: 'non-game',
    techStack: ['Tauri v2', 'React', 'TypeScript', 'Vite', 'Rust'],
    workflow: ['npm run tauri build (.app)'],
    aiTools: ['Claude Code (Opus, Subagent-Driven TDD)'],
    github: 'https://github.com/MartianLee/side-project-tracker',
    imgSrc: '/static/projects/side-project-tracker.png',
  },
  {
    title: 'Shoulder Check',
    slug: 'shoulder-check',
    kind: 'Web App',
    kindKo: '웹 앱',
    description:
      'A web app to calculate and track bag weight — a smart bag-weight checker for healthier shoulders. You can save your own bags for later.',
    descriptionKo:
      '가방 무게를 계산하고 추적하는 웹 앱입니다. 어깨 건강을 위한 똑똑한 가방 무게 체커예요. 나만의 가방을 저장해 놓을 수 있어요.',
    summary: 'A bag-weight calculator for healthier shoulders, with saved bags.',
    summaryKo: '어깨 건강을 위해 가방 무게를 계산하고 저장해 두는 웹 앱입니다.',
    orb: 'shoulder',
    category: 'non-game',
    techStack: ['React', 'TypeScript', 'Next.js'],
    demo: 'https://project-shoulder-check.vercel.app/',
    imgSrc: '/static/projects/shoulder-check.png',
  },
  {
    title: 'More Munch',
    slug: 'more-munch',
    kind: 'Web Service',
    kindKo: '웹 서비스',
    description:
      'A lunch-recommendation service for office workers. It auto-collects nearby restaurants (discoverable via the OpenClaw skill-optimized API) and suggests a fresh lunch every day based on your visit history and ratings.',
    descriptionKo:
      '직장인을 위한 점심 추천 서비스입니다. 주변 식당을 자동으로 수집(OpenClaw 스킬 최적화 API로 탐색 가능)하고, 방문 이력과 평점을 바탕으로 매일 새로운 점심을 추천합니다.',
    summary: 'Picks a fresh office lunch every day from nearby restaurants and your visit history.',
    summaryKo: '주변 식당과 방문 기록을 바탕으로 매일 새로운 점심을 골라 주는 서비스입니다.',
    orb: 'munch',
    category: 'non-game',
    techStack: [
      'NestJS 11',
      'TypeScript',
      'SQLite',
      'Kakao/Naver API Integration',
      'OpenClaw Skill-Optimized API',
      'Docker Compose',
    ],
    workflow: ['Docker Compose Deploy', 'API-First + Swagger'],
    aiTools: ['Claude CLI (Primary Build)', 'OpenClaw Skill Integration'],
    github: 'https://github.com/MartianLee/project-more-munch',
  },
  {
    title: 'First Defense',
    slug: 'first-defense',
    kind: 'Tower Defense',
    kindKo: '타워 디펜스',
    description:
      'A 2.5D roguelite tower defense built in Godot 4.8. Fifteen animal units merge three of a kind, combine six synergies and hold off waves of mushrooms across four maps. It runs in the browser, installs on a phone as an offline app, and comes with an MCP server that lets an AI assistant play the real game.',
    descriptionKo:
      'Godot 4.8로 만든 2.5D 로그라이트 타워 디펜스입니다. 동물 유닛 15종을 셋씩 합체하고 시너지 6종을 엮어, 맵 네 곳에서 몰려오는 버섯 군단을 막습니다. 브라우저에서 바로 실행되고, 휴대폰에 설치하면 오프라인에서도 됩니다. AI가 실제 게임을 플레이할 수 있는 MCP 서버도 들어 있습니다.',
    summary: 'A 2.5D roguelite tower defense in Godot 4.8 that you, or an AI over MCP, can play.',
    summaryKo: '사람도, MCP로 연결한 AI도 플레이할 수 있는 Godot 4.8 기반 2.5D 타워 디펜스입니다.',
    orb: 'defense',
    category: 'game',
    techStack: ['Godot 4.8', 'GDScript', 'Node.js (MCP Server)', 'PWA', 'GitHub Pages'],
    workflow: ['GitHub Actions: Godot Web Export', 'GitHub Pages Auto Deploy'],
    aiTools: ['Gemini CLI (First Build)', 'Claude Code (Graphics, Performance, MCP)'],
    demo: 'https://martianlee.github.io/godot-first-defense/',
    github: 'https://github.com/MartianLee/godot-first-defense',
    imgSrc: '/static/projects/first-defense-thumbnail.webp',
  },
  {
    title: 'Fish Tank Simulator',
    slug: 'fish-tank-simulator',
    kind: 'Idle Game',
    kindKo: '방치형 게임',
    description:
      'A pixel-art idle productivity tool that blends a Pomodoro timer with an aquarium sim. Complete focus sessions to earn fish eggs, collect 12+ species, and grow your own tank.',
    descriptionKo:
      '뽀모도로 타이머와 아쿠아리움 시뮬레이션을 결합한 픽셀아트 방치형 생산성 도구입니다. 집중 세션을 완료해 물고기 알을 얻고, 12종 이상을 모아 나만의 수조를 키웁니다.',
    summary: 'A pixel-art Pomodoro timer where finished focus sessions grow your aquarium.',
    summaryKo: '집중 세션을 마칠 때마다 수조가 자라는 픽셀아트 뽀모도로 타이머입니다.',
    orb: 'fish',
    category: 'game',
    techStack: ['Phaser3', 'TypeScript', 'Vercel'],
    workflow: ['Vercel Git Deploy'],
    aiTools: ['Augment Code + GPT-5/5.1 (Conversational Iteration, Oct 2025)'],
    demo: 'https://phaser3-fish-tank.vercel.app/',
    imgSrc: '/static/projects/phaser3-fish-tank.jpg',
  },
  {
    title: 'Earth Invaders',
    slug: 'earth-invaders',
    kind: 'Arcade Game',
    kindKo: '아케이드 게임',
    description:
      'A Phaser3 arcade shooter. Fend off the aliens invading Earth, classic arcade style.',
    descriptionKo:
      'Phaser3로 만든 아케이드 슈팅 게임입니다. 지구를 침공하는 외계인을 고전 아케이드 방식으로 막아냅니다.',
    summary: 'A Phaser 3 arcade shooter: hold off the aliens invading Earth.',
    summaryKo: '지구를 침공하는 외계인을 막는 Phaser 3 아케이드 슈팅 게임입니다.',
    orb: 'invaders',
    category: 'game',
    techStack: ['Phaser3', 'TypeScript', 'Rollup', 'Vercel'],
    workflow: ['Vercel Git Deploy'],
    aiTools: ['GPT (Prompt Copy-Paste Start, ~2023)', 'Augment Code (Minor Support, mid-2025)'],
    demo: 'https://phaser3-rollup-typescript-vercel.vercel.app/',
    imgSrc: '/static/projects/earth-invaders.png',
  },
]

export default projectsData
