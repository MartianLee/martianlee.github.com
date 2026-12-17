export interface Career {
  company: string
  role: string
  roleKo?: string
  period: string
  /** Whole years for the tenure chart; months live in `period`. `endYear: null` means current. */
  startYear: number
  endYear: number | null
  description: string
  descriptionKo?: string
  techStack?: string[]
  imgSrc?: string
  href?: string
}

const careerData: Career[] = [
  {
    company: 'UJET',
    role: 'Software Engineer 2',
    roleKo: '소프트웨어 엔지니어 2',
    period: '2024.04 - Present',
    startYear: 2024,
    endYear: null,
    description: 'UJET is AI-Powered Cloud Contact Center Platform for Premium CX',
    descriptionKo: 'UJET은 프리미엄 CX를 위한 AI 기반 클라우드 컨택센터 플랫폼입니다',
    techStack: ['Rails', 'GCP', 'Node.js', 'TypeScript', 'Kubernetes'],
    imgSrc: '/static/projects/ujet-logo.svg',
    href: 'https://ujet.cx/',
  },
  {
    company: 'TomorrowUse',
    role: 'Co-founder / CTO',
    roleKo: '공동창업자 / CTO',
    period: '2022.05 - 2023.10',
    startYear: 2022,
    endYear: 2023,
    description:
      'Climate-tech startup (product: Stepping). Sole engineer on a three-person founding team; built carbon-measurement and offset products end-to-end: app, infra, and CI/CD.',
    descriptionKo:
      '기후테크 스타트업입니다(제품: Stepping). 3인 창업팀의 유일한 개발자로 탄소 측정·상쇄 제품을 앱부터 인프라, CI/CD까지 만들어 출시했습니다.',
    techStack: ['Next.js', 'React', 'Nest.js', 'PostgreSQL', 'AWS', '0to1'],
    imgSrc: '/static/projects/stepping-logo.png',
    href: '/climate',
  },
  {
    company: 'Miso',
    role: 'Frontend Developer',
    roleKo: '프론트엔드 개발자',
    period: '2021.09 - 2022.06',
    startYear: 2021,
    endYear: 2022,
    description:
      "South Korea's leading home services platform. Maintained the supplier app and built back-office tools with the CX team, raising CX agent throughput per hour by more than 10%.",
    descriptionKo:
      '대한민국 대표 홈서비스 플랫폼입니다. 공급자 앱을 유지보수하고 CX 팀과 함께 백오피스 도구를 개발해 상담원의 시간당 처리량을 10% 이상 높였습니다.',
    techStack: ['React', 'React Native', 'Redux', 'TypeScript'],
    imgSrc: '/static/projects/miso-logo.png',
    href: 'https://miso.kr/',
  },
  {
    company: 'FUMI',
    role: 'Software Engineer',
    roleKo: '소프트웨어 엔지니어',
    period: '2020.07 - 2021.08',
    startYear: 2020,
    endYear: 2021,
    description:
      'Fashion commerce startup. Built the shopping tab client from zero to one and launched the seller shop, which onboarded more than 500 brands and stores. Then built segmented push delivery, wishlist and cart, and an A/B test setup for product recommendations together with the marketing team.',
    descriptionKo:
      '패션 커머스 스타트업입니다. 쇼핑 탭 클라이언트를 처음부터 만들고 셀러샵을 출시해 브랜드·스토어 500곳 이상이 입점했습니다. 이후 마케팅팀과 함께 세그먼트 푸시 발송, 찜·장바구니, 상품 추천 A/B 테스트 환경을 만들었습니다.',
    techStack: ['Angular', 'Ionic', 'Express', 'Sequelize', 'GraphQL', 'TypeScript', 'AWS'],
  },
]

export default careerData
