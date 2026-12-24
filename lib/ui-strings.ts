// Bilingual UI strings. English is the SSR default (recruiter-facing / SEO);
// Korean renders client-side when the language toggle is set to "ko".
// Plain data module (no hooks) so it is importable from anywhere.

export type Lang = 'en' | 'ko'

/** Replace {name} placeholders: fill('{n} posts', { n: 69 }) → '69 posts'. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match
  )
}

export interface UIStrings {
  nav: { projects: string; writing: string; aiMap: string; notes: string; about: string }
  cv: string
  footer: { location: string }
  masthead: {
    eyebrow: string
    tagline: string
    viewProjects: string
    writing: string
  }
  sections: {
    allProjects: string
    allPosts: string
    writingIntro: string
  }
  contact: { open: string; email: string; seoul: string; mars: string }
  list: {
    tags: string
    all: string
    newer: string
    older: string
    allTags: string
    readGauge: string
    readMin: string
    pageOf: string
    pagination: string
    filterByTag: string
    latestPosts: string
    moreTags: string
  }
  post: {
    backToWriting: string
    onThisPage: string
    previous: string
    next: string
    editOnGitHub: string
    studyNote: string
    table: string
    stage: string
    stageLabel: string
    stages: { seedling: string; budding: string; evergreen: string }
    morePosts: string
  }
  projectsPage: {
    highlights: string
    others: string
    details: string
    /** `{list}` is replaced with the linked names, joined with ', ' */
    alsoBuilt: string
    back: string
    game: string
    appTool: string
    liveDemo: string
    techStack: string
    workflow: string
    builtWithAI: string
    intro: string
    kind: string
    source: string
    figure: string
    previous: string
    next: string
    spec: string
    more: string
  }
  about: {
    experience: string
    name: string
    globeLabel: string
    litAt: string
    subsolar: string
    jezero: string
    jezeroTime: string
    season: string
    faceSun: string
    faceJezero: string
    drag: string
    climate: { eyebrow: string; body: string; link: string }
  }
  hud: {
    live: string
    lmst: string
    mtc: string
    msd: string
    season: string
    light: string
    northern: string
    seasons: { spring: string; summer: string; autumn: string; winter: string }
  }
  home: { projects: string; posts: string; experience: string }
  tenure: { label: string; hint: string; now: string; readout: string }
  band: {
    writingLog: string
    postCount: string
    tagCount: string
    latest: string
    sideProjects: string
    projectCount: string
    appsCount: string
    gamesCount: string
  }
  notFound: {
    eyebrow: string
    noSignal: string
    title: string
    body: string
    mars: string
    home: string
    posts: string
  }
  aiMap: {
    lede: string
    updated: string
    mapLabel: string
    panelLabel: string
    viewLabel: string
    views: { orbit: string; line: string }
    keyLabel: string
    zoomIn: string
    zoomOut: string
    fit: string
    hint: string
    startTitle: string
    startIntro: string
    way: { orbit: string; line: string }
    startOpen: string
    readTitle: string
    read: string
    clear: string
    why: string
    posts: string
    from: string
    to: string
    compare: string
    sources: string
    inferred: string
    listTitle: string
    listIntro: string
    listOpen: string
    roots: string
    more: string
    editorial: string
    path: { exit: string; back: string; prev: string; next: string; finish: string }
    search: { label: string; placeholder: string; none: string }
    time: { play: string; pause: string; label: string; shown: string }
  }
}

export const ui: Record<Lang, UIStrings> = {
  en: {
    nav: {
      projects: 'Projects',
      writing: 'Posts',
      aiMap: 'AI Map',
      notes: 'Notes',
      about: 'About',
    },
    cv: 'CV ↗',
    footer: { location: 'Seoul · UTC+9' },
    masthead: {
      eyebrow: 'Software Engineer @ UJET · ex-Co-founder/CTO · Seoul, open to global roles',
      tagline: 'I move fast with AI — and keep the decisions that matter human.',
      viewProjects: '↓ View projects',
      writing: 'Posts',
    },
    sections: {
      allProjects: 'All projects →',
      allPosts: 'All posts →',
      writingIntro: 'I take large codebases apart and write down how they actually work.',
    },
    contact: {
      open: 'Open to senior product and full-stack engineering roles, globally.',
      email: 'Email ↗',
      seoul: 'It is {time} in Seoul (UTC+9).',
      mars: 'A message to Mars would take {d} right now.',
    },
    list: {
      tags: 'Tags',
      all: 'All',
      newer: '← Newer',
      older: 'Older →',
      allTags: 'All {n} tags →',
      readGauge: '{n} min read',
      readMin: '{n} min',
      pageOf: '{current} / {total}',
      pagination: 'Pagination',
      filterByTag: 'Filter by tag',
      latestPosts: 'Latest posts',
      moreTags: '{n} more tags',
    },
    post: {
      backToWriting: '← Posts',
      onThisPage: 'On this page',
      previous: '← PREVIOUS',
      next: 'NEXT →',
      editOnGitHub: 'Edit on GitHub ↗',
      studyNote: 'Study note · analyzed with AI',
      table: 'Table',
      stage: 'Digital garden stage',
      stageLabel: 'Stage',
      stages: { seedling: 'Seedling', budding: 'Budding', evergreen: 'Evergreen' },
      morePosts: 'More posts',
    },
    projectsPage: {
      highlights: 'Highlights',
      others: 'Also built',
      details: 'Details →',
      alsoBuilt: 'Also built: {list}.',
      back: '← Projects',
      game: 'Game',
      appTool: 'App / Tool',
      liveDemo: 'Live Demo ↗',
      techStack: 'Tech stack',
      workflow: 'Workflow',
      builtWithAI: 'Built with AI',
      intro: "Things I've built.",
      kind: 'Kind',
      source: 'Source',
      figure: 'Fig. 1',
      previous: 'Previous',
      next: 'Next',
      spec: 'Spec sheet',
      more: 'More projects',
    },
    about: {
      experience: 'Experience',
      name: 'SeongHwa Lee',
      globeLabel: 'Mars as lit by the Sun right now',
      litAt: 'Mars as lit at {time} UTC',
      subsolar: 'Subsolar point',
      jezero: 'Jezero',
      jezeroTime: 'Jezero local time',
      season: 'Season',
      faceSun: 'Face the Sun',
      faceJezero: 'Face Jezero',
      drag: 'Drag to rotate',
      climate: {
        eyebrow: 'Earth Driven Developer',
        body: 'The carbon measurement and offset products I built at a climate-tech startup, plus a series that explains carbon from first principles.',
        link: 'Climate →',
      },
    },
    hud: {
      live: 'Live · Jezero Crater 18.44°N 77.45°E',
      lmst: 'Local solar time',
      mtc: 'Coordinated Mars time',
      msd: 'Mars sol date',
      season: 'Season',
      light: 'Earth → Mars light time',
      northern: 'northern',
      seasons: { spring: 'spring', summer: 'summer', autumn: 'autumn', winter: 'winter' },
    },
    home: { projects: 'Projects', posts: 'Recent posts', experience: 'Experience' },
    tenure: {
      label: 'Career timeline, 2020 to now',
      hint: 'Bars run from the start year to the end year. Hover or tap the timeline, or focus it and use the arrow keys, to read any year.',
      now: 'Now',
      readout: '{year} · {roles}',
    },
    band: {
      writingLog: 'Writing log',
      postCount: '{n} posts',
      tagCount: '{n} tags',
      latest: 'latest {date}',
      sideProjects: 'Side projects',
      projectCount: '{n} projects',
      appsCount: '{n} apps & tools',
      gamesCount: '{n} games',
    },
    notFound: {
      eyebrow: 'Error 404',
      noSignal: 'No signal at this address',
      title: 'Signal lost',
      body: 'There is no page at this address. It may have moved, or it was never written.',
      mars: 'Even a reply from Mars takes {d} right now. This page is not on its way.',
      home: '← Back home',
      posts: 'Browse posts',
    },
    aiMap: {
      lede: 'From one chatbot to agents that write code and drive browsers: a map of where AI technologies and tools came from, and what they led to, from 2023 to 2026.',
      updated: 'Last updated {date}',
      mapLabel:
        'AI map. Use the arrow keys to move between entries in date order and Enter to open one.',
      panelLabel: 'Entry details',
      viewLabel: 'Layout',
      views: { orbit: 'Orbit', line: 'Timeline' },
      keyLabel: 'Color key',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fit: 'Fit',
      hint: 'Click a dot to light its lineage · drag to pan · ⌘/Ctrl + wheel to zoom',
      startTitle: 'Where to start',
      startIntro: 'Each dot is one technology or event.',
      way: {
        orbit: 'Time runs outward: inner rings are older, outer rings are recent.',
        line: 'Time runs from left to right.',
      },
      startOpen: 'Follow one of these paths, or pick any dot.',
      readTitle: 'How to read it',
      read: 'Color is the field. Dot size is an editorial rating of importance. Solid lines are lineage that a source states, dashed lines are inferred. Pick a dot and grey lines show what to compare it with. A white ring means this blog has a related post. Numbers on a path are reading order, not lineage.',
      clear: '← Clear',
      why: 'What changed',
      posts: 'Related posts on this blog',
      from: 'Where it came from',
      to: 'What it led to',
      compare: 'Compare with',
      sources: 'Sources',
      inferred: 'inferred',
      listTitle: 'Every entry',
      listIntro: 'Everything on the map in date order.',
      listOpen: 'Click a name to open it on the map.',
      roots: 'Before 2023',
      more: 'More',
      editorial:
        'Which entries appear, and the size of their dots, is an editorial call. Dashed links are inferred.',
      path: {
        exit: 'Exit',
        back: '← Back to the path',
        prev: 'Previous',
        next: 'Next',
        finish: 'Finish',
      },
      search: {
        label: 'Search the map',
        placeholder: 'Search',
        none: 'Nothing matches “{q}”.',
      },
      time: { play: 'Play', pause: 'Pause', label: 'Point in time', shown: '{n} shown' },
    },
  },
  ko: {
    nav: { projects: '프로젝트', writing: '글', aiMap: 'AI Map', notes: '노트', about: '소개' },
    cv: '이력서 ↗',
    footer: { location: '서울 · UTC+9' },
    masthead: {
      eyebrow: 'UJET 소프트웨어 엔지니어 · 전 공동창업자/CTO · 서울, 글로벌 채용 오픈',
      tagline: 'AI로 빠르게 움직이되, 정말 중요한 결정은 사람의 몫으로 남깁니다.',
      viewProjects: '↓ 프로젝트 보기',
      writing: '글',
    },
    sections: {
      allProjects: '전체 프로젝트 →',
      allPosts: '전체 글 →',
      writingIntro: '거대한 코드베이스를 뜯어보고, 실제로 어떻게 동작하는지 기록합니다.',
    },
    contact: {
      open: '시니어 프로덕트 엔지니어 / 풀스택 엔지니어 포지션이라면 국내외 어디든 열려 있습니다.',
      email: '이메일 ↗',
      seoul: '서울은 지금 {time}입니다(UTC+9).',
      mars: '지금 화성에 메시지를 보내면 {d} 걸립니다.',
    },
    list: {
      tags: '태그',
      all: '전체',
      newer: '← 최신',
      older: '이전 →',
      allTags: '태그 {n}개 전체 →',
      readGauge: '{n}분 분량',
      readMin: '{n}분',
      pageOf: '{current} / {total}',
      pagination: '페이지 이동',
      filterByTag: '태그로 거르기',
      latestPosts: '최근 글',
      moreTags: '태그 {n}개 더',
    },
    post: {
      backToWriting: '← 글 목록',
      onThisPage: '목차',
      previous: '← 이전 글',
      next: '다음 글 →',
      editOnGitHub: 'GitHub에서 편집 ↗',
      studyNote: '학습 노트 · AI와 함께 분석',
      table: '표',
      stage: '디지털 가든 단계',
      stageLabel: '단계',
      stages: { seedling: '새싹', budding: '성장 중', evergreen: '상록수' },
      morePosts: '다른 글',
    },
    projectsPage: {
      highlights: '하이라이트',
      others: '그 밖의 작업',
      details: '자세히 →',
      alsoBuilt: '그 밖에 {list}도 만들었습니다.',
      back: '← 프로젝트',
      game: '게임',
      appTool: '앱 / 도구',
      liveDemo: '라이브 데모 ↗',
      techStack: '기술 스택',
      workflow: '워크플로우',
      builtWithAI: 'AI와 함께 제작',
      intro: '직접 만든 것들입니다.',
      kind: '종류',
      source: '소스',
      figure: '그림 1',
      previous: '이전',
      next: '다음',
      spec: '사양서',
      more: '다른 프로젝트',
    },
    about: {
      experience: '경력',
      name: '이성화',
      globeLabel: '지금 태양 빛을 받는 화성',
      litAt: '{time} UTC 기준 화성',
      subsolar: '태양 직하점',
      jezero: '제제로',
      jezeroTime: '제제로 현지 시각',
      season: '계절',
      faceSun: '해 쪽 보기',
      faceJezero: '제제로 보기',
      drag: '끌어서 돌리기',
      climate: {
        eyebrow: 'Earth Driven Developer',
        body: '기후테크 스타트업에서 만든 탄소 측정·상쇄 제품과, 탄소를 기본 원리부터 풀어 쓰는 시리즈를 모아 두었습니다.',
        link: 'Climate 페이지 →',
      },
    },
    hud: {
      live: '실시간 · 제제로 크레이터 18.44°N 77.45°E',
      lmst: '현지 태양시',
      mtc: '화성 협정시',
      msd: '화성 솔 날짜',
      season: '계절',
      light: '지구 → 화성 빛 도달 시간',
      northern: '북반구',
      seasons: { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' },
    },
    home: { projects: '프로젝트', posts: '최근 글', experience: '경력' },
    tenure: {
      label: '경력 타임라인, 2020년부터 지금까지',
      hint: '막대는 시작 연도부터 종료 연도까지입니다. 타임라인에 마우스를 올리거나 탭하고, 포커스한 뒤 방향키로 연도를 읽을 수 있습니다.',
      now: '현재',
      readout: '{year} · {roles}',
    },
    band: {
      writingLog: '글 기록',
      postCount: '글 {n}편',
      tagCount: '태그 {n}개',
      latest: '최근 {date}',
      sideProjects: '사이드 프로젝트',
      projectCount: '프로젝트 {n}개',
      appsCount: '앱·도구 {n}개',
      gamesCount: '게임 {n}개',
    },
    notFound: {
      eyebrow: '오류 404',
      noSignal: '이 주소에서는 신호가 없습니다',
      title: '신호 끊김',
      body: '이 주소에는 페이지가 없습니다. 옮겨졌거나 아직 쓰이지 않은 페이지입니다.',
      mars: '지금은 화성에서 오는 답장도 {d} 걸립니다. 이 페이지는 오고 있지 않습니다.',
      home: '← 홈으로',
      posts: '글 둘러보기',
    },
    aiMap: {
      lede: '챗봇 하나에서 시작해 코드를 쓰고 브라우저를 움직이는 에이전트까지, 2023년부터 2026년까지 AI 기술과 도구가 무엇에서 나와 무엇으로 이어졌는지 그린 지도입니다.',
      updated: '마지막 갱신 {date}',
      mapLabel: 'AI 지도입니다. 방향키로 항목을 날짜순으로 옮겨 다니고 Enter로 엽니다.',
      panelLabel: '항목 정보',
      viewLabel: '배치',
      views: { orbit: '궤도', line: '연표' },
      keyLabel: '분야별 색',
      zoomIn: '확대',
      zoomOut: '축소',
      fit: '전체 보기',
      hint: '점을 누르면 계보가 켜집니다 · 끌어서 이동 · ⌘/Ctrl+휠로 확대',
      startTitle: '어디부터 볼까요?',
      startIntro: '점 하나가 기술이나 사건 하나입니다.',
      way: {
        orbit: '시간은 바깥으로 흐릅니다. 안쪽 궤도가 과거, 바깥쪽이 최근입니다.',
        line: '시간은 왼쪽에서 오른쪽으로 흐릅니다.',
      },
      startOpen: '아래 길을 따라가거나 아무 점이나 눌러 보세요.',
      readTitle: '읽는 법',
      read: '색은 분야입니다. 점의 크기는 이 지도가 매긴 중요도입니다. 실선은 출처가 직접 밝힌 계보이고, 점선은 추정한 계보입니다. 점을 고르면 비교하거나 대안으로 볼 기술이 회색 선으로 이어집니다. 흰 테두리는 이 블로그에 관련 글이 있다는 표시입니다. 길의 번호는 읽는 순서이며 계보가 아닙니다.',
      clear: '← 선택 해제',
      why: '무엇이 달라졌나',
      posts: '이 블로그의 관련 글',
      from: '어디에서 왔나',
      to: '무엇으로 이어졌나',
      compare: '견주어 볼 기술',
      sources: '출처',
      inferred: '추정',
      listTitle: '전체 목록',
      listIntro: '지도에 있는 항목을 날짜순으로 정리했습니다.',
      listOpen: '이름을 누르면 지도에서 열립니다.',
      roots: '2023년 이전',
      more: '자세히',
      editorial: '항목 선정과 점의 크기는 편집 판단입니다. 점선으로 그린 관계는 추정입니다.',
      path: {
        exit: '나가기',
        back: '← 길로 돌아가기',
        prev: '이전',
        next: '다음',
        finish: '마치기',
      },
      search: { label: '지도 검색', placeholder: '검색', none: '“{q}”에 맞는 항목이 없습니다.' },
      time: { play: '재생', pause: '일시정지', label: '시점', shown: '{n}개' },
    },
  },
}
