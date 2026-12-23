import type { AiMapLane, AiMapNode, AiMapStory } from '../lib/ai-map/types.ts'

// What belongs on the map: something later work depends on, or that changed how people work. Not a list of versions.
// Dates: a model's public release, a technique's first paper version, a tool's public repository or launch, the day of an event.

export const AI_MAP_UPDATED = '2026-12-23'

/** Order and colours were checked together for colour-vision deficiency; do not reorder one without the other. */
export const aiMapLanes: AiMapLane[] = [
  {
    id: 'models',
    name: {
      en: 'Models',
      ko: '모델',
    },
    color: '#d95926',
  },
  {
    id: 'training',
    name: {
      en: 'Training & reasoning',
      ko: '학습·추론 기법',
    },
    color: '#1f9fb0',
  },
  {
    id: 'runtime',
    name: {
      en: 'Runtime & local',
      ko: '실행·로컬',
    },
    color: '#c98500',
  },
  {
    id: 'media',
    name: {
      en: 'Image, video, voice',
      ko: '이미지·영상·음성',
    },
    color: '#d55181',
  },
  {
    id: 'context',
    name: {
      en: 'Context & memory',
      ko: '컨텍스트·기억',
    },
    color: '#3987e5',
  },
  {
    id: 'protocols',
    name: {
      en: 'Protocols',
      ko: '프로토콜·규약',
    },
    color: '#199e70',
  },
  {
    id: 'agents',
    name: {
      en: 'Agents & tools',
      ko: '에이전트·도구',
    },
    color: '#9085e9',
  },
]

export const aiMapNodes: AiMapNode[] = [
  {
    id: 'transformer',
    name: 'Transformer',
    date: '2017-06-12',
    lane: 'models',
    by: 'Google',
    weight: 3,
    what: {
      en: 'A network architecture for sequence modelling built on attention instead of recurrence.',
      ko: '순환 구조 대신 어텐션으로 시퀀스를 처리하는 신경망 구조입니다.',
    },
    why: {
      en: 'It became the base architecture of the large language models that followed.',
      ko: '이후 나온 대형 언어 모델 대부분이 이 구조를 바탕으로 합니다.',
    },
    from: [],
    sources: [
      {
        title: 'Attention Is All You Need',
        url: 'https://arxiv.org/abs/1706.03762',
      },
    ],
    posts: ['2026-04-17-attention-is-all-you-need-paper-note'],
  },
  {
    id: 'rag',
    name: 'RAG',
    date: '2020-05-22',
    lane: 'context',
    by: 'Facebook AI Research',
    weight: 3,
    what: {
      en: 'A method that retrieves documents at query time and feeds them to a generative model.',
      ko: '질문이 들어올 때 문서를 찾아 생성 모델에 함께 넣어 주는 방법입니다.',
    },
    why: {
      en: 'It became the default way to connect language models to private or fresh data without retraining.',
      ko: '재학습 없이 비공개 자료나 최신 자료를 모델에 연결할 때 가장 먼저 고려하는 방법입니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2005.11401',
        note: {
          en: 'Retrieval added to a transformer generator',
          ko: '트랜스포머 생성 모델에 검색을 결합',
        },
      },
    ],
    sources: [
      {
        title: 'RAG paper',
        url: 'https://arxiv.org/abs/2005.11401',
      },
    ],
    posts: ['2026-05-30-weknora-architecture', '2026-07-06-firecrawl-architecture'],
  },
  {
    id: 'gpt-3',
    name: 'GPT-3',
    date: '2020-05-28',
    lane: 'models',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'A large language model that could do new tasks from a few examples in the prompt.',
      ko: '프롬프트에 예시 몇 개만 넣어도 새로운 작업을 해내는 대형 언어 모델입니다.',
    },
    why: {
      en: 'Writing a prompt became an alternative to training a task-specific model.',
      ko: '작업마다 모델을 따로 학습시키는 대신 프롬프트를 쓰는 방법이 생겼습니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2005.14165',
        note: {
          en: 'attention-based architecture, scaled up',
          ko: '어텐션 구조를 크게 키움',
        },
      },
    ],
    sources: [
      {
        title: 'Language Models are Few-Shot Learners',
        url: 'https://arxiv.org/abs/2005.14165',
      },
    ],
    posts: ['2026-06-21-gpt-3-paper-note'],
  },
  {
    id: 'chain-of-thought',
    name: 'Chain-of-thought',
    date: '2022-01-28',
    lane: 'training',
    by: 'Google',
    weight: 2,
    what: {
      en: 'A prompting method that has the model write intermediate reasoning steps before answering.',
      ko: '답을 내기 전에 중간 추론 과정을 쓰게 하는 프롬프트 기법입니다.',
    },
    why: {
      en: 'It showed that spending more output on reasoning improves answers, an idea later trained directly into models.',
      ko: '풀이 과정을 길게 쓸수록 어려운 문제를 더 잘 푼다는 것을 보여 주었습니다. 이 아이디어는 나중에 모델 학습에 직접 들어갔습니다.',
    },
    from: [
      {
        id: 'gpt-3',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2201.11903',
        note: {
          en: 'prompting a large model with worked examples',
          ko: '풀이 예시로 큰 모델의 답을 유도',
        },
      },
    ],
    sources: [
      {
        title: 'Chain-of-Thought Prompting Elicits Reasoning in LLMs',
        url: 'https://arxiv.org/abs/2201.11903',
      },
    ],
    posts: [],
  },
  {
    id: 'instructgpt',
    name: 'InstructGPT / RLHF',
    date: '2022-03-04',
    lane: 'training',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'Fine-tuning GPT-3 with human demonstrations and then reinforcement learning from human preferences.',
      ko: 'GPT-3를 사람의 시범과 선호 평가로 다시 학습시킨 연구입니다.',
    },
    why: {
      en: 'Human-feedback post-training became a standard step for turning a base model into an assistant.',
      ko: '사람의 피드백으로 기본 모델을 대화형 비서로 다듬는 과정이 표준으로 자리 잡았습니다.',
    },
    from: [
      {
        id: 'gpt-3',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2203.02155',
        note: {
          en: 'GPT-3 fine-tuned with human feedback',
          ko: 'GPT-3를 사람의 피드백으로 미세조정',
        },
      },
    ],
    sources: [
      {
        title: 'Training language models to follow instructions with human feedback',
        url: 'https://arxiv.org/abs/2203.02155',
      },
    ],
    posts: ['2026-06-29-instructgpt-paper-note'],
  },
  {
    id: 'flash-attention',
    name: 'FlashAttention',
    date: '2022-05-27',
    lane: 'runtime',
    by: 'Stanford',
    weight: 2,
    what: {
      en: 'An IO-aware implementation of exact attention that reduces GPU memory traffic.',
      ko: '근사하지 않은 어텐션을 그대로 계산하면서 GPU 메모리 이동을 줄인 구현입니다.',
    },
    why: {
      en: 'Training and inference got faster and longer sequences became practical; later serving and speech systems use it.',
      ko: '학습과 추론이 빨라지고 더 긴 입력도 다룹니다. 이후 나온 여러 서빙 시스템이 이 구현을 사용합니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2205.14135',
        note: {
          en: 'Memory-aware version of its attention',
          ko: '어텐션 계산을 메모리에 맞게 최적화',
        },
      },
    ],
    sources: [
      {
        title: 'FlashAttention paper',
        url: 'https://arxiv.org/abs/2205.14135',
      },
    ],
    posts: [],
  },
  {
    id: 'github-copilot',
    name: 'GitHub Copilot',
    date: '2022-06-21',
    lane: 'agents',
    by: 'GitHub',
    weight: 2,
    what: {
      en: 'An AI code completion assistant inside the editor, shown here at general availability after a 2021 preview.',
      ko: '편집기 안에서 코드를 자동 완성해 주는 도구입니다. 2021년 미리보기를 거쳐 정식 출시되었습니다.',
    },
    why: {
      en: 'It made AI help an ordinary part of writing code, the starting point later coding agents moved beyond.',
      ko: 'AI의 도움을 받아 코드를 쓰는 일이 흔해졌습니다. 이후 나온 코딩 에이전트도 여기서 출발했습니다.',
    },
    from: [],
    sources: [
      {
        title: 'GitHub Copilot is generally available',
        url: 'https://blog.github.com/news-insights/product-news/github-copilot-is-generally-available-to-all-developers/',
      },
    ],
    posts: [],
  },
  {
    id: 'stable-diffusion',
    name: 'Stable Diffusion',
    date: '2022-08-22',
    lane: 'media',
    by: 'Stability AI, CompVis',
    weight: 3,
    what: {
      en: 'An openly downloadable text-to-image model that runs on a consumer GPU.',
      ko: '일반 소비자용 GPU에서도 도는, 내려받을 수 있는 이미지 생성 모델입니다.',
    },
    why: {
      en: 'Open weights produced a large ecosystem of fine-tunes, control tools and research built directly on it.',
      ko: '가중치가 공개되면서 미세조정 모델, 제어 도구, 후속 연구가 이 모델 위에 쌓였습니다.',
    },
    from: [],
    sources: [
      {
        title: 'Public release',
        url: 'https://stability.ai/news-updates/stable-diffusion-public-release',
      },
      {
        title: 'Latent diffusion paper',
        url: 'https://arxiv.org/abs/2112.10752',
      },
    ],
    posts: [],
  },
  {
    id: 'whisper',
    name: 'Whisper',
    date: '2022-09',
    lane: 'media',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'An open-source speech recognition model that is robust across many languages.',
      ko: '여러 언어에 강한 오픈소스 음성 인식 모델입니다.',
    },
    why: {
      en: 'Good transcription became free to build in, and later speech models use it to label their training audio.',
      ko: '품질 좋은 받아쓰기 기능을 무료로 제품에 넣을 수 있습니다. 이후 나온 음성 모델은 학습용 음성을 글로 옮기는 데도 Whisper를 씁니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/whisper/',
        note: {
          en: 'Transformer applied to speech',
          ko: '음성에 적용한 트랜스포머',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing Whisper',
        url: 'https://openai.com/index/whisper/',
      },
    ],
    posts: [],
  },
  {
    id: 'react',
    name: 'ReAct',
    date: '2022-10-06',
    lane: 'agents',
    by: 'Princeton / Google',
    weight: 2,
    what: {
      en: 'A prompting method that alternates reasoning steps with actions such as searching and reading the result.',
      ko: '추론과 행동(검색, 결과 읽기)을 번갈아 하게 하는 프롬프트 기법입니다.',
    },
    why: {
      en: 'It described the reason, act, observe loop that tool-using agents are built around.',
      ko: '도구를 쓰는 에이전트는 대부분 생각하고, 행동하고, 결과를 보는 이 반복을 기본 구조로 삼습니다.',
    },
    from: [
      {
        id: 'chain-of-thought',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2210.03629',
        note: {
          en: 'Reasoning traces, now interleaved with actions',
          ko: '추론 과정 사이에 행동을 넣음',
        },
      },
    ],
    sources: [
      {
        title: 'ReAct (arXiv 2210.03629)',
        url: 'https://arxiv.org/abs/2210.03629',
      },
    ],
    posts: [],
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    date: '2022-11-30',
    lane: 'models',
    by: 'OpenAI',
    weight: 3,
    what: {
      en: 'A free-form chat interface to a GPT-3.5 series model trained with RLHF.',
      ko: 'RLHF로 학습한 GPT-3.5 계열 모델과 자유롭게 대화하는 서비스입니다.',
    },
    why: {
      en: 'Chat became the default way people use language models, and other labs raced to ship assistants.',
      ko: '언어 모델은 이제 채팅으로 쓰는 것이 기본입니다. 다른 회사들도 서둘러 비서형 제품을 내놓았습니다.',
    },
    from: [
      {
        id: 'instructgpt',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/chatgpt/',
        note: {
          en: 'RLHF training method',
          ko: 'RLHF 학습 방법',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing ChatGPT',
        url: 'https://openai.com/index/chatgpt/',
      },
    ],
    posts: [],
  },
  {
    id: 'speculative-decoding',
    name: 'Speculative decoding',
    date: '2022-11-30',
    lane: 'runtime',
    by: 'Google',
    weight: 2,
    what: {
      en: 'A small draft model proposes tokens and the large model verifies them in parallel.',
      ko: '작은 모델이 토큰을 미리 제안하고 큰 모델이 한꺼번에 검증하는 기법입니다.',
    },
    why: {
      en: 'It speeds generation without changing the output distribution and is now common from phones to large serving clusters.',
      ko: '결과 분포를 바꾸지 않고 생성 속도를 높입니다. 지금은 스마트폰부터 대규모 서버까지 흔히 쓰입니다.',
    },
    from: [],
    sources: [
      {
        title: 'Speculative decoding paper',
        url: 'https://arxiv.org/abs/2211.17192',
      },
    ],
    posts: [],
  },
  {
    id: 'constitutional-ai',
    name: 'Constitutional AI',
    date: '2022-12-15',
    lane: 'training',
    by: 'Anthropic',
    weight: 1,
    what: {
      en: 'Alignment training in which a model critiques and ranks outputs against written principles.',
      ko: '글로 적은 원칙에 따라 모델이 스스로 답을 비판하고 순위를 매기게 하는 정렬(alignment) 학습 방법입니다.',
    },
    why: {
      en: 'AI-generated feedback (RLAIF) could replace much of the human preference labelling.',
      ko: '사람이 하던 선호 평가의 상당 부분을 AI 피드백(RLAIF)으로 대신할 수 있습니다.',
    },
    from: [
      {
        id: 'instructgpt',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2212.08073',
        note: {
          en: 'RLHF, with AI judgments as preference labels',
          ko: 'RLHF의 선호 평가를 AI가 맡음',
        },
      },
    ],
    sources: [
      {
        title: 'Constitutional AI: Harmlessness from AI Feedback',
        url: 'https://arxiv.org/abs/2212.08073',
      },
    ],
    posts: [],
  },
  {
    id: 'controlnet',
    name: 'ControlNet',
    date: '2023-02-10',
    lane: 'media',
    by: 'Stanford',
    weight: 2,
    what: {
      en: 'A network added to an image model so that edges, depth or a human pose steer the picture.',
      ko: '윤곽선, 깊이, 사람의 자세 같은 조건으로 그림을 조종하도록 이미지 생성 모델에 덧붙이는 신경망입니다.',
    },
    why: {
      en: 'Composition no longer depended on the prompt alone, and the original model stayed unchanged while the control was trained.',
      ko: '프롬프트만으로는 맞추기 어려운 구도를 직접 지정합니다. 원래 모델은 그대로 두고 제어 부분만 학습합니다.',
    },
    from: [
      {
        id: 'stable-diffusion',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2302.05543',
        note: {
          en: 'Adds conditions to Stable Diffusion',
          ko: 'Stable Diffusion에 조건 입력을 추가',
        },
      },
    ],
    sources: [
      {
        title: 'Adding Conditional Control to Text-to-Image Diffusion Models',
        url: 'https://arxiv.org/abs/2302.05543',
      },
    ],
    posts: [],
  },
  {
    id: 'llama',
    name: 'LLaMA',
    date: '2023-02-24',
    lane: 'models',
    by: 'Meta',
    weight: 2,
    what: {
      en: 'A family of efficient foundation models trained on public data and shared with researchers.',
      ko: '공개 데이터로 학습해 연구자에게 공유한 효율적인 기반 모델입니다.',
    },
    why: {
      en: 'Strong weights outside the big labs started a wave of open fine-tuning and local-model work.',
      ko: '연구자들이 가중치를 직접 다룰 수 있게 되자, 모델을 미세조정해 공개하거나 로컬에서 돌리는 작업이 쏟아졌습니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2302.13971',
        note: {
          en: 'Built on the Transformer architecture',
          ko: '트랜스포머 아키텍처 기반',
        },
      },
    ],
    sources: [
      {
        title: 'LLaMA: Open and Efficient Foundation Language Models',
        url: 'https://arxiv.org/abs/2302.13971',
      },
      {
        title: 'Introducing LLaMA (Meta AI)',
        url: 'https://ai.meta.com/blog/large-language-model-llama-meta-ai/',
      },
    ],
    posts: [
      '2026-07-10-llama-paper-note',
      '2026-07-13-llama-2-paper-note',
      '2026-07-24-llama-3-paper-note',
    ],
  },
  {
    id: 'llama-cpp',
    name: 'llama.cpp',
    date: '2023-03-10',
    lane: 'runtime',
    by: 'Georgi Gerganov',
    weight: 3,
    what: {
      en: 'A C/C++ engine that runs quantized language models on ordinary laptops and CPUs.',
      ko: '양자화한 언어 모델을 평범한 노트북과 CPU에서 돌리는 C/C++ 엔진입니다.',
    },
    why: {
      en: 'It started the local-LLM ecosystem and its GGUF file format; the team joined Hugging Face in February 2026.',
      ko: '로컬 LLM 생태계와 GGUF 파일 형식의 출발점입니다. 개발팀은 2026년 2월 Hugging Face에 합류했습니다.',
    },
    from: [
      {
        id: 'llama',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://github.com/ggml-org/llama.cpp/blob/master-074bea2/README.md',
        note: {
          en: 'LLaMA weights gave it a model to run',
          ko: '돌려 볼 수 있는 가중치가 생김',
        },
      },
    ],
    sources: [
      {
        title: 'llama.cpp repository',
        url: 'https://github.com/ggml-org/llama.cpp',
      },
      {
        title: 'ggml.ai joins Hugging Face',
        url: 'https://github.com/ggml-org/llama.cpp/discussions/19759',
      },
    ],
    posts: [],
  },
  {
    id: 'gpt-4',
    name: 'GPT-4',
    date: '2023-03-14',
    lane: 'models',
    by: 'OpenAI',
    weight: 3,
    what: {
      en: 'A multimodal model taking text and images, with a large jump on professional exams.',
      ko: '텍스트와 이미지를 함께 받는 모델로, 전문 시험 성적이 크게 올랐습니다.',
    },
    why: {
      en: 'It set the quality bar competitors aimed at and made many LLM applications practical.',
      ko: '경쟁사가 따라잡아야 할 기준이 생겼고, 많은 LLM 응용이 비로소 쓸 만해졌습니다.',
    },
    from: [
      {
        id: 'chatgpt',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/gpt-4-research/',
        note: {
          en: 'shipped in ChatGPT, using lessons from it',
          ko: 'ChatGPT 운영에서 얻은 교훈을 반영해 ChatGPT에 탑재',
        },
      },
    ],
    sources: [
      {
        title: 'GPT-4',
        url: 'https://openai.com/index/gpt-4-research/',
      },
    ],
    posts: [],
  },
  {
    id: 'autogpt',
    name: 'AutoGPT',
    date: '2023-03-16',
    lane: 'agents',
    by: 'Significant Gravitas',
    weight: 2,
    what: {
      en: 'An open-source program that lets a model pursue a goal by planning and calling tools in a loop.',
      ko: '모델이 계획과 도구 호출을 반복하며 스스로 목표를 좇게 하는 오픈소스 프로그램입니다.',
    },
    why: {
      en: 'It put autonomous agents in front of a mass audience and made their reliability limits obvious.',
      ko: '자율 에이전트를 대중에게 알렸고, 동시에 신뢰성의 한계도 분명히 드러냈습니다.',
    },
    from: [
      {
        id: 'react',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Think and act loop run without a human',
          ko: '생각과 행동의 반복을 사람 없이 실행',
        },
      },
      {
        id: 'gpt-4',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://github.com/Significant-Gravitas/AutoGPT/blob/v0.2.0/README.md',
        note: {
          en: 'A model strong enough to attempt multi-step goals',
          ko: '여러 단계짜리 목표를 시도할 만큼 강한 모델',
        },
      },
    ],
    sources: [
      {
        title: 'AutoGPT repository (created 2023-03-16)',
        url: 'https://github.com/Significant-Gravitas/AutoGPT',
      },
    ],
    posts: ['2026-03-13-langchain-architecture'],
  },
  {
    id: 'chatgpt-plugins',
    name: 'ChatGPT plugins',
    date: '2023-03-23',
    lane: 'protocols',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'Third-party APIs described by a manifest and OpenAPI file that ChatGPT could choose to call.',
      ko: '매니페스트와 OpenAPI 파일로 설명한 외부 API를 ChatGPT가 골라 부르는 기능입니다.',
    },
    why: {
      en: 'It was the first mass-market test of a model using outside services, and set the pattern of describing tools to a model.',
      ko: '모델이 외부 서비스를 쓰는 첫 대중적 실험이었고, 도구를 모델에게 설명하는 방식의 본보기를 남겼습니다.',
    },
    from: [
      {
        id: 'chatgpt',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/chatgpt-plugins/',
        note: {
          en: 'Added outside tools to the chat product',
          ko: '채팅 제품에 외부 도구를 연결',
        },
      },
    ],
    sources: [
      {
        title: 'ChatGPT plugins',
        url: 'https://openai.com/index/chatgpt-plugins/',
      },
    ],
    posts: [],
  },
  {
    id: 'vector-db',
    name: 'Vector DB wave',
    date: '2023-03-23',
    lane: 'context',
    by: 'OpenAI and DB vendors',
    weight: 2,
    what: {
      en: "Databases that search embeddings. The date is OpenAI's plugin launch, whose open-source retrieval plugin pushed them into the mainstream.",
      ko: '임베딩을 검색하는 데이터베이스입니다. 날짜는 이 기술이 널리 알려진 계기인 OpenAI 검색 플러그인의 발표일입니다.',
    },
    why: {
      en: 'The plugin listed Pinecone, Milvus, Qdrant, Redis, Weaviate and Zilliz, and embed-then-search became the standard RAG stack.',
      ko: '이 플러그인은 Pinecone, Milvus, Qdrant 같은 제품을 목록에 올렸고, 임베딩한 뒤 검색하는 구조가 RAG의 표준 구성이 되었습니다.',
    },
    from: [
      {
        id: 'rag',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Retrieve-then-generate, now backed by embedding stores',
          ko: '검색 후 생성을 임베딩 저장소로 구현',
        },
      },
    ],
    sources: [
      {
        title: 'ChatGPT plugins',
        url: 'https://openai.com/index/chatgpt-plugins/',
      },
    ],
    posts: [],
  },
  {
    id: 'long-context-100k',
    name: 'Claude 100K context',
    date: '2023-05-11',
    lane: 'context',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: "Claude's context window grew from 9K to 100K tokens.",
      ko: 'Claude의 컨텍스트가 9천 토큰에서 10만 토큰으로 늘었습니다.',
    },
    why: {
      en: 'Whole reports or several code files could go into one prompt, so retrieval was no longer the only option.',
      ko: '보고서 전체나 코드 파일 여러 개를 한 번에 넣을 수 있어, 검색 말고 다른 선택지도 생겼습니다.',
    },
    from: [],
    sources: [
      {
        title: '100K context windows',
        url: 'https://www.anthropic.com/news/100k-context-windows',
      },
    ],
    posts: [],
  },
  {
    id: 'qlora',
    name: 'QLoRA',
    date: '2023-05-23',
    lane: 'runtime',
    by: 'University of Washington',
    weight: 2,
    what: {
      en: 'Fine-tuning a 4-bit quantized model by training small LoRA adapters.',
      ko: '4비트로 양자화한 모델에 작은 LoRA 어댑터만 학습시키는 미세조정 방법입니다.',
    },
    why: {
      en: 'Fine-tuning very large open models became possible on a single GPU.',
      ko: '아주 큰 공개 모델도 GPU 한 장으로 미세조정할 수 있습니다.',
    },
    from: [
      {
        id: 'llama',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2305.14314',
        note: {
          en: 'Fine-tuned open LLaMA models',
          ko: '공개된 LLaMA 모델을 미세조정',
        },
      },
    ],
    sources: [
      {
        title: 'QLoRA paper',
        url: 'https://arxiv.org/abs/2305.14314',
      },
    ],
    posts: [],
  },
  {
    id: 'dpo',
    name: 'DPO',
    date: '2023-05-29',
    lane: 'training',
    by: 'Stanford',
    weight: 1,
    what: {
      en: 'Direct Preference Optimization trains on preference pairs without a separate reward model or RL loop.',
      ko: '별도의 보상 모델이나 강화학습 없이 선호 쌍으로 바로 학습하는 방법입니다.',
    },
    why: {
      en: 'Preference tuning became cheap and simple enough for open-model teams to do routinely.',
      ko: '선호 학습이 싸고 단순해져 공개 모델 팀도 일상적으로 씁니다.',
    },
    from: [
      {
        id: 'instructgpt',
        relation: 'response',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2305.18290',
        note: {
          en: 'same preference goal without the RL step',
          ko: '목표는 같고 강화학습 단계는 제거',
        },
      },
    ],
    sources: [
      {
        title: 'Direct Preference Optimization',
        url: 'https://arxiv.org/abs/2305.18290',
      },
    ],
    posts: [],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    date: '2023-06',
    lane: 'runtime',
    by: 'Ollama',
    weight: 2,
    what: {
      en: 'A one-command tool for downloading and running open models locally.',
      ko: '명령 한 줄로 공개 모델을 내려받아 내 컴퓨터에서 돌리는 도구입니다.',
    },
    why: {
      en: 'It made local models routine for developers. In March 2026 it previewed running on Apple silicon with MLX.',
      ko: '이제 개발자들이 로컬 모델을 일상적으로 씁니다. 2026년 3월에는 애플 실리콘에서 MLX로 실행하는 미리보기를 내놓았습니다.',
    },
    from: [
      {
        id: 'llama-cpp',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://github.com/ollama/ollama',
        note: {
          en: 'Used llama.cpp as inference backend',
          ko: 'llama.cpp를 추론 엔진으로 사용',
        },
      },
    ],
    sources: [
      {
        title: 'Ollama repository',
        url: 'https://github.com/ollama/ollama',
      },
      {
        title: 'Ollama on MLX',
        url: 'https://ollama.com/blog/mlx',
      },
    ],
    posts: ['2026-03-15-ollama-architecture'],
  },
  {
    id: 'function-calling',
    name: 'Function calling',
    date: '2023-06-13',
    lane: 'protocols',
    by: 'OpenAI',
    weight: 3,
    what: {
      en: 'An API feature where the model returns JSON arguments for functions the developer describes.',
      ko: '개발자가 설명한 함수에 맞춰 모델이 JSON 인자를 돌려주는 API 기능입니다.',
    },
    why: {
      en: 'Tool use became a supported API primitive instead of parsing free text, and other vendors followed the shape.',
      ko: '자유 텍스트를 해석해 도구를 부르던 일이 정식 API 기능으로 바뀌었고, 다른 회사들도 비슷한 형태를 따랐습니다.',
    },
    from: [
      {
        id: 'chatgpt-plugins',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/function-calling-and-other-api-updates/',
        note: {
          en: 'Tool calling opened to any developer',
          ko: '도구 호출을 모든 개발자에게 개방',
        },
      },
      {
        id: 'react',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Structured version of the action step',
          ko: '행동 단계를 구조화',
        },
      },
    ],
    sources: [
      {
        title: 'Function calling and other API updates',
        url: 'https://openai.com/index/function-calling-and-other-api-updates/',
      },
    ],
    posts: [],
  },
  {
    id: 'vllm',
    name: 'vLLM',
    date: '2023-06-20',
    lane: 'runtime',
    by: 'UC Berkeley',
    weight: 3,
    what: {
      en: 'A serving engine using PagedAttention, which manages the KV cache like OS memory pages.',
      ko: 'KV 캐시를 운영체제의 메모리 페이지처럼 관리하는 PagedAttention 기반 서빙 엔진입니다.',
    },
    why: {
      en: 'Much higher throughput per GPU made self-hosting open models practical, and it became a standard serving engine.',
      ko: 'GPU당 처리량을 크게 늘려 공개 모델을 직접 운영할 만하게 만든, 표준 서빙 엔진 중 하나입니다.',
    },
    from: [],
    sources: [
      {
        title: 'vLLM announcement',
        url: 'https://vllm.ai/blog/2023-06-20-vllm',
      },
      {
        title: 'PagedAttention paper',
        url: 'https://arxiv.org/abs/2309.06180',
      },
    ],
    posts: [],
  },
  {
    id: 'on-policy-distillation',
    name: 'On-policy distillation',
    date: '2023-06-23',
    lane: 'training',
    by: 'Google DeepMind',
    weight: 1,
    what: {
      en: 'A student model learns from teacher feedback on text the student generated itself.',
      ko: '학생 모델이 직접 만든 글에 교사 모델이 피드백을 주는 증류 방법입니다.',
    },
    why: {
      en: "It fixes a train/inference mismatch and is now a consolidation step, for example merging DeepSeek-V4's expert models.",
      ko: '학습할 때와 실제로 쓸 때의 차이를 줄입니다. DeepSeek-V4에서는 분야별 전문가 모델을 하나로 합치는 데 쓰였습니다.',
    },
    from: [],
    sources: [
      {
        title: 'On-Policy Distillation of Language Models (GKD)',
        url: 'https://arxiv.org/abs/2306.13649',
      },
      {
        title: 'DeepSeek-V4 report',
        url: 'https://arxiv.org/html/2606.19348',
      },
    ],
    posts: [],
  },
  {
    id: 'swe-bench',
    name: 'SWE-bench',
    date: '2023-10',
    lane: 'agents',
    by: 'Princeton',
    weight: 3,
    what: {
      en: 'A benchmark that asks a model to resolve real GitHub issues by editing a whole repository.',
      ko: '저장소 전체를 놓고 코드를 고쳐 실제 GitHub 이슈를 해결하게 하는 벤치마크입니다.',
    },
    why: {
      en: 'It gave coding agents a shared, realistic score; the best model at release solved under 2% of tasks.',
      ko: '실제 저장소의 문제를 푸는 능력을 같은 기준으로 비교할 수 있습니다. 공개 당시에는 가장 좋은 모델도 2%를 풀지 못했습니다.',
    },
    from: [],
    sources: [
      {
        title: 'SWE-bench (arXiv 2310.06770)',
        url: 'https://arxiv.org/abs/2310.06770',
      },
    ],
    posts: [],
  },
  {
    id: 'memgpt',
    name: 'MemGPT',
    date: '2023-10-12',
    lane: 'context',
    by: 'UC Berkeley',
    weight: 2,
    what: {
      en: 'An agent design that moves information between the context window and external storage, like virtual memory in an OS.',
      ko: '운영체제의 가상 메모리처럼 컨텍스트와 외부 저장소 사이로 정보를 옮기는 에이전트 설계입니다.',
    },
    why: {
      en: 'It framed agent memory as something the model manages itself, an idea later memory systems cite.',
      ko: '모델이 자기 기억을 직접 관리한다는 관점을 제시했고, 이후 메모리 시스템들이 이 연구를 인용합니다.',
    },
    from: [
      {
        id: 'rag',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2310.08560',
        note: {
          en: 'External retrieval, now written and managed by the model',
          ko: '외부 검색을 모델이 직접 쓰고 관리',
        },
      },
    ],
    sources: [
      {
        title: 'MemGPT paper',
        url: 'https://arxiv.org/abs/2310.08560',
      },
    ],
    posts: ['2026-05-13-agentmemory-architecture'],
  },
  {
    id: 'mixtral',
    name: 'Mixtral 8x7B (MoE)',
    date: '2023-12-11',
    lane: 'models',
    by: 'Mistral AI',
    weight: 2,
    what: {
      en: 'An open-weight sparse mixture-of-experts model that activates only some experts per token.',
      ko: '토큰마다 일부 전문가만 켜는 희소 혼합 전문가(MoE) 공개 모델입니다.',
    },
    why: {
      en: 'It made mixture-of-experts a mainstream design for open models.',
      ko: 'MoE를 공개 모델의 주류 설계로 끌어올렸습니다.',
    },
    from: [],
    sources: [
      {
        title: 'Mixtral of experts',
        url: 'https://mistral.ai/news/mixtral-of-experts',
      },
      {
        title: 'Mixtral of Experts (paper)',
        url: 'https://arxiv.org/abs/2401.04088',
      },
    ],
    posts: [],
  },
  {
    id: 'disaggregation',
    name: 'Split prefill/decode',
    date: '2024-01-18',
    lane: 'runtime',
    by: 'Peking University, UCSD',
    weight: 2,
    what: {
      en: 'Running prompt processing and token generation on separate GPUs, as the DistServe paper proposed.',
      ko: '프롬프트 처리와 토큰 생성을 서로 다른 GPU에서 돌리는 방식으로, DistServe 논문이 제안했습니다.',
    },
    why: {
      en: "It became a mainstream design for large-scale serving, adopted by NVIDIA's open-source Dynamo framework in 2025.",
      ko: '대규모 서빙의 주류 설계가 되었고, NVIDIA의 오픈소스 프레임워크 Dynamo도 2025년에 이 방식을 채택했습니다.',
    },
    from: [
      {
        id: 'vllm',
        relation: 'response',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2401.09670',
        note: {
          en: 'Targets latency interference in colocated serving',
          ko: '한곳에서 서빙할 때 생기는 지연 간섭을 해결',
        },
      },
      {
        id: 'flash-attention',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2401.09670',
        note: {
          en: 'Integrates FlashAttention kernels',
          ko: 'FlashAttention 커널 사용',
        },
      },
    ],
    sources: [
      {
        title: 'DistServe paper',
        url: 'https://arxiv.org/abs/2401.09670',
      },
      {
        title: 'NVIDIA Dynamo',
        url: 'https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/',
      },
    ],
    posts: [],
  },
  {
    id: 'grpo',
    name: 'GRPO',
    date: '2024-02-05',
    lane: 'training',
    by: 'DeepSeek',
    weight: 2,
    what: {
      en: 'A reinforcement learning algorithm that judges each answer against the average reward of its group, with no separate value model as in PPO.',
      ko: '같은 질문에 답을 여러 개 만들고, 그 묶음의 평균 보상을 기준으로 각 답을 평가하는 강화학습 알고리즘입니다. PPO와 달리 가치 모델이 따로 필요 없습니다.',
    },
    why: {
      en: 'It became a common way to train reasoning with RL, including in DeepSeek-R1.',
      ko: 'DeepSeek-R1을 비롯해 추론 능력을 강화학습으로 키울 때 널리 쓰입니다.',
    },
    from: [
      {
        id: 'instructgpt',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'a variant of PPO',
          ko: 'PPO를 변형한 방식',
        },
      },
    ],
    sources: [
      {
        title: 'DeepSeekMath',
        url: 'https://arxiv.org/abs/2402.03300',
      },
    ],
    posts: [],
  },
  {
    id: 'gemini-1m',
    name: '1M-token context',
    date: '2024-02-15',
    lane: 'context',
    by: 'Google',
    weight: 3,
    what: {
      en: 'Gemini 1.5 Pro offered up to 1 million tokens of context in private preview.',
      ko: 'Gemini 1.5 Pro가 비공개 미리보기로 최대 100만 토큰 컨텍스트를 제공했습니다.',
    },
    why: {
      en: 'Hours of media or large codebases fit in one request; by March 2026 Claude also offered 1M at standard pricing.',
      ko: '몇 시간 분량의 영상이나 큰 코드베이스가 요청 하나에 들어갑니다. 2026년 3월에는 Claude도 100만 토큰을 일반 요금으로 제공했습니다.',
    },
    from: [
      {
        id: 'long-context-100k',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Ten times the 100K window of 2023',
          ko: '2023년 100K 창의 열 배',
        },
      },
    ],
    sources: [
      {
        title: 'Gemini 1.5 announcement',
        url: 'https://blog.google/technology/ai/google-gemini-next-generation-model-february-2024/',
      },
      {
        title: 'Claude 1M context GA',
        url: 'https://claude.com/resources/articles/1m-context-ga',
      },
    ],
    posts: [],
  },
  {
    id: 'sora',
    name: 'Sora',
    date: '2024-02-15',
    lane: 'media',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'A diffusion transformer that generates video from spacetime patches.',
      ko: '시공간 패치(spacetime patch) 단위로 영상을 만드는 확산 트랜스포머입니다.',
    },
    why: {
      en: 'It set off the video-model race and framed video generation as world simulation; OpenAI discontinued the Sora app and API in 2026.',
      ko: '영상 모델 경쟁에 불을 붙였고, 영상 생성을 세계 시뮬레이션으로 보는 관점을 제시했습니다. OpenAI는 2026년에 Sora 앱과 API를 종료했습니다.',
    },
    from: [
      {
        id: 'stable-diffusion',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Diffusion in a compressed latent space',
          ko: '압축된 잠재 공간에서의 확산',
        },
      },
    ],
    sources: [
      {
        title: 'Video models as world simulators',
        url: 'https://openai.com/index/video-generation-models-as-world-simulators/',
      },
      {
        title: 'Sora discontinuation',
        url: 'https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation',
      },
    ],
    posts: [],
  },
  {
    id: 'devin',
    name: 'Devin',
    date: '2024-03-12',
    lane: 'agents',
    by: 'Cognition',
    weight: 2,
    what: {
      en: 'A hosted AI software engineer with its own shell, editor and browser in a sandbox.',
      ko: '샌드박스 안에 셸, 편집기, 브라우저를 갖춘 호스팅형 AI 소프트웨어 엔지니어입니다.',
    },
    why: {
      en: 'It moved the product idea from completing code to delegating a whole task, and set off a wave of agent builders.',
      ko: '제품의 방향이 코드 완성에서 작업 위임으로 옮겨 갔고, 에이전트를 만드는 팀이 크게 늘었습니다.',
    },
    from: [
      {
        id: 'swe-bench',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://cognition.com/blog/introducing-devin',
        note: {
          en: 'Headline result was measured on SWE-bench',
          ko: '대표 성과를 SWE-bench로 측정',
        },
      },
      {
        id: 'github-copilot',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'From suggestions to delegated tasks',
          ko: '제안에서 작업 위임으로',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing Devin',
        url: 'https://cognition.com/blog/introducing-devin',
      },
    ],
    posts: [],
  },
  {
    id: 'swe-agent',
    name: 'SWE-agent',
    date: '2024-04-02',
    lane: 'agents',
    by: 'Princeton',
    weight: 2,
    what: {
      en: 'An open research agent with a command interface designed for models to browse, edit and test code.',
      ko: '모델이 코드를 살펴보고 고치고 테스트하기 쉽도록 명령 인터페이스를 설계한 공개 연구용 에이전트입니다.',
    },
    why: {
      en: 'It showed that the interface around a model strongly affects how well it codes, and did it in the open.',
      ko: '모델을 둘러싼 인터페이스가 코딩 성능을 크게 좌우한다는 사실을 공개 연구로 보여 주었습니다.',
    },
    from: [
      {
        id: 'swe-bench',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2405.15793',
        note: {
          en: 'Built and evaluated against SWE-bench',
          ko: 'SWE-bench를 기준으로 개발·평가',
        },
      },
      {
        id: 'react',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2405.15793',
        note: {
          en: 'Reason and act loop applied to repositories',
          ko: '추론과 행동의 반복을 저장소에 적용',
        },
      },
    ],
    sources: [
      {
        title: 'SWE-agent (arXiv 2405.15793)',
        url: 'https://arxiv.org/abs/2405.15793',
      },
      {
        title: 'SWE-agent repository',
        url: 'https://github.com/SWE-agent/SWE-agent',
      },
    ],
    posts: ['2026-05-17-openhands-architecture'],
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    date: '2024-05-13',
    lane: 'models',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'A single model trained end to end on text, vision and audio.',
      ko: '텍스트, 이미지, 음성을 하나의 신경망으로 함께 학습한 모델입니다.',
    },
    why: {
      en: 'One model could answer in voice with little delay instead of chaining several. Text and images reached free users first; the new voice mode came later.',
      ko: '모델 여러 개를 이어 붙이지 않고도 지연이 짧은 음성 대화를 할 수 있습니다. 텍스트와 이미지는 무료 사용자에게 먼저 열렸고, 새 음성 모드는 뒤에 나왔습니다.',
    },
    from: [
      {
        id: 'gpt-4',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/hello-gpt-4o/',
        note: {
          en: 'GPT-4 level text, natively multimodal',
          ko: 'GPT-4 수준의 언어 능력을 멀티모달로',
        },
      },
    ],
    sources: [
      {
        title: 'Hello GPT-4o',
        url: 'https://openai.com/index/hello-gpt-4o/',
      },
    ],
    posts: [],
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    date: '2024-06-20',
    lane: 'models',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'A mid-priced model that outperformed the larger Claude 3 Opus, especially at coding.',
      ko: '중간 가격대 모델이지만 더 큰 Claude 3 Opus보다 성능이 좋고, 특히 코딩에서 앞섭니다.',
    },
    why: {
      en: 'Its coding ability made agentic coding tools much more usable.',
      ko: '코딩 능력이 올라가면서 에이전트형 코딩 도구가 훨씬 쓸 만해졌습니다.',
    },
    from: [],
    sources: [
      {
        title: 'Claude 3.5 Sonnet',
        url: 'https://www.anthropic.com/news/claude-3-5-sonnet',
      },
      {
        title: 'Claude Platform release notes',
        url: 'https://platform.claude.com/docs/en/release-notes/overview',
      },
    ],
    posts: [],
  },
  {
    id: 'structured-outputs',
    name: 'Structured Outputs',
    date: '2024-08-06',
    lane: 'protocols',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'An API option that makes a reply or a function call follow the JSON Schema the developer supplies.',
      ko: '모델의 답이나 함수 호출이 개발자가 준 JSON 스키마를 그대로 따르게 하는 API 옵션입니다.',
    },
    why: {
      en: 'JSON mode did not guarantee a given schema. With the format fixed, programs can use the output directly, though the values inside can still be wrong.',
      ko: '이전의 JSON 모드는 지정한 스키마까지 보장하지는 않았습니다. 이제 형식은 지켜지므로 프로그램이 출력을 바로 받아 쓰지만, 값 자체는 여전히 틀릴 수 있습니다.',
    },
    from: [
      {
        id: 'function-calling',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-structured-outputs-in-the-api/',
        note: {
          en: 'Adds a strict option to function definitions',
          ko: '함수 정의에 strict 옵션을 추가',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing Structured Outputs in the API',
        url: 'https://openai.com/index/introducing-structured-outputs-in-the-api/',
      },
    ],
    posts: [],
  },
  {
    id: 'prompt-caching',
    name: 'Prompt caching',
    date: '2024-08-14',
    lane: 'context',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'An API feature that stores a processed prompt prefix and reuses it across calls.',
      ko: '처리한 프롬프트 앞부분을 저장해 두고 다음 호출에서 다시 쓰는 API 기능입니다.',
    },
    why: {
      en: 'Resending large contexts became far cheaper and faster, which made long agent loops affordable.',
      ko: '큰 컨텍스트를 반복해서 보내는 비용과 시간이 크게 줄어, 긴 에이전트 작업도 감당할 만해졌습니다.',
    },
    from: [
      {
        id: 'long-context-100k',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Long prompts were costly to resend',
          ko: '긴 프롬프트를 다시 보내는 비용 문제',
        },
      },
    ],
    sources: [
      {
        title: 'Claude API release notes',
        url: 'https://platform.claude.com/docs/en/release-notes/overview',
      },
      {
        title: 'Prompt caching post',
        url: 'https://claude.com/blog/prompt-caching',
      },
    ],
    posts: [],
  },
  {
    id: 'o1',
    name: 'OpenAI o1',
    date: '2024-09-12',
    lane: 'models',
    by: 'OpenAI',
    weight: 3,
    what: {
      en: 'A model trained with reinforcement learning to produce a long chain of thought before answering.',
      ko: '답하기 전에 긴 추론 과정을 거치도록 강화학습으로 훈련한 모델입니다.',
    },
    why: {
      en: 'Thinking time (test-time compute) became a second scaling axis next to model size.',
      ko: '모델을 키우는 것 말고도, 답하기 전에 더 오래 계산하게 해서 성능을 올리는 길이 열렸습니다.',
    },
    from: [
      {
        id: 'chain-of-thought',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'step-by-step reasoning, now trained with RL',
          ko: '단계별 추론을 강화학습으로 훈련',
        },
      },
    ],
    sources: [
      {
        title: 'Learning to reason with LLMs',
        url: 'https://openai.com/index/learning-to-reason-with-llms/',
      },
    ],
    posts: [],
  },
  {
    id: 'qwen2-5',
    name: 'Qwen2.5',
    date: '2024-09-19',
    lane: 'models',
    by: 'Alibaba',
    weight: 2,
    what: {
      en: 'An open model family in seven sizes from 0.5B to 72B, with separate coding and math versions.',
      ko: '0.5B부터 72B까지 일곱 가지 크기로 나온 공개 모델군입니다. 코딩용과 수학용 모델도 따로 있습니다.',
    },
    why: {
      en: 'Small open models became a base others build on; DeepSeek used several of them for the distilled versions of R1.',
      ko: '다른 팀들이 작은 공개 모델을 가져다 새 모델의 바탕으로 씁니다. DeepSeek도 R1의 증류판을 만들 때 여러 크기의 Qwen2.5를 썼습니다.',
    },
    from: [
      {
        id: 'transformer',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2412.15115',
        note: {
          en: 'Dense, decoder-only transformer',
          ko: '디코더만 쓰는 밀집(dense) 트랜스포머',
        },
      },
    ],
    sources: [
      {
        title: 'Qwen2.5: A Party of Foundation Models',
        url: 'https://qwenlm.github.io/blog/qwen2.5/',
      },
      {
        title: 'Qwen2.5 Technical Report',
        url: 'https://arxiv.org/abs/2412.15115',
      },
    ],
    posts: [],
  },
  {
    id: 'realtime-voice',
    name: 'Realtime speech API',
    date: '2024-10-01',
    lane: 'media',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'An API for speech-to-speech conversation with GPT-4o, including interruptions.',
      ko: '끼어들기까지 처리하는 GPT-4o 음성 대화 API입니다.',
    },
    why: {
      en: 'Voice apps no longer had to chain transcription, a text model and speech synthesis.',
      ko: '받아쓰기, 텍스트 모델, 음성 합성을 이어 붙이지 않고도 음성 앱을 만들 수 있습니다.',
    },
    from: [
      {
        id: 'whisper',
        relation: 'response',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-the-realtime-api/',
        note: {
          en: 'Replaces the transcribe-then-reply pipeline',
          ko: '받아쓴 뒤 답하던 구조를 대체',
        },
      },
      {
        id: 'gpt-4o',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-the-realtime-api/',
        note: {
          en: "GPT-4o's speech ability as an API",
          ko: 'GPT-4o의 음성 능력을 API로 제공',
        },
      },
    ],
    sources: [
      {
        title: 'Realtime API',
        url: 'https://openai.com/index/introducing-the-realtime-api/',
      },
    ],
    posts: [],
  },
  {
    id: 'computer-use',
    name: 'Computer use',
    date: '2024-10-22',
    lane: 'agents',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'An API capability where the model reads screenshots and controls the mouse and keyboard.',
      ko: '모델이 화면을 보고 마우스와 키보드를 조작하는 API 기능입니다.',
    },
    why: {
      en: 'Agents could operate software that has no API, though it launched as experimental and error-prone.',
      ko: 'API가 없는 소프트웨어도 에이전트가 다룹니다. 출시 당시에는 실험 단계였고 실수도 잦았습니다.',
    },
    from: [
      {
        id: 'claude-3-5-sonnet',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/news/3-5-models-and-computer-use',
        note: {
          en: 'Shipped as a capability of this model',
          ko: '이 모델의 기능으로 출시',
        },
      },
      {
        id: 'react',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Observe and act loop over the screen',
          ko: '화면을 보고 행동하는 반복',
        },
      },
    ],
    sources: [
      {
        title: 'Claude 3.5 models and computer use',
        url: 'https://www.anthropic.com/news/3-5-models-and-computer-use',
      },
    ],
    posts: ['2026-06-30-browser-use-architecture'],
  },
  {
    id: 'rlvr',
    name: 'RLVR',
    date: '2024-11-22',
    lane: 'training',
    by: 'Ai2',
    weight: 2,
    what: {
      en: 'Reinforcement learning whose reward comes from a program, such as an answer check or a test run.',
      ko: '정답 대조나 테스트 실행처럼 프로그램으로 확인한 결과를 보상으로 쓰는 강화학습입니다.',
    },
    why: {
      en: 'The method got an open recipe and a name, useful wherever correctness can be checked, such as math and code.',
      ko: '방법이 공개되고 이름도 붙었습니다. 수학이나 코드처럼 정답을 확인할 수 있는 분야라면 어디든 쓸모가 있습니다.',
    },
    from: [
      {
        id: 'instructgpt',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2411.15124',
        note: {
          en: 'RL post-training with checks replacing preference models',
          ko: '선호 모델 대신 검증기로 보상',
        },
      },
    ],
    sources: [
      {
        title: 'Tulu 3',
        url: 'https://arxiv.org/abs/2411.15124',
      },
    ],
    posts: [],
  },
  {
    id: 'cursor-agent',
    name: 'Cursor agent',
    date: '2024-11-24',
    lane: 'agents',
    by: 'Anysphere',
    weight: 2,
    what: {
      en: 'An agent mode in the Cursor editor that picks its own context and runs terminal commands.',
      ko: '스스로 맥락을 고르고 터미널 명령까지 실행하는 Cursor 편집기의 에이전트 모드입니다.',
    },
    why: {
      en: 'Multi-file, command-running agents arrived inside an everyday editor rather than a separate service.',
      ko: '여러 파일을 고치고 명령을 실행하는 에이전트가 별도 서비스가 아니라 매일 쓰는 편집기 안으로 들어왔습니다.',
    },
    from: [
      {
        id: 'github-copilot',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'AI in the editor, now acting on files',
          ko: '편집기 속 AI가 파일을 직접 수정',
        },
      },
      {
        id: 'claude-3-5-sonnet',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Coding model often paired with Cursor Composer',
          ko: 'Cursor Composer와 자주 함께 쓰인 코딩 모델',
        },
      },
    ],
    sources: [
      {
        title: 'Cursor changelog 0.43',
        url: 'https://www.cursor.com/changelog/0-43-x',
      },
    ],
    posts: ['2026-06-30-cline-architecture'],
  },
  {
    id: 'mcp',
    name: 'MCP',
    date: '2024-11-25',
    lane: 'protocols',
    by: 'Anthropic',
    weight: 3,
    what: {
      en: 'The Model Context Protocol, an open standard for connecting AI applications to tools and data.',
      ko: 'AI 앱을 도구와 데이터에 연결하는 개방형 표준입니다.',
    },
    why: {
      en: 'One server could now serve many clients, replacing per-app integrations; rival vendors adopted it.',
      ko: '앱마다 연동을 따로 만드는 대신, 서버 하나를 만들어 여러 클라이언트에서 함께 씁니다. 경쟁사들도 채택했습니다.',
    },
    from: [
      {
        id: 'function-calling',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Model tool calls, standardized across apps',
          ko: '도구 호출을 앱 사이의 표준으로',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing the Model Context Protocol',
        url: 'https://www.anthropic.com/news/model-context-protocol',
      },
      {
        title: 'MCP specification 2024-11-05',
        url: 'https://modelcontextprotocol.io/specification/2024-11-05',
      },
    ],
    posts: [],
  },
  {
    id: 'deep-research',
    name: 'Deep Research',
    date: '2024-12-11',
    lane: 'context',
    by: 'Google',
    weight: 2,
    what: {
      en: 'A Gemini agent that plans, searches the web repeatedly and writes a sourced report.',
      ko: '계획을 세우고 웹을 여러 번 검색해 출처가 달린 보고서를 쓰는 Gemini 에이전트입니다.',
    },
    why: {
      en: 'Retrieval changed from one lookup into a multi-step research loop, and other vendors shipped their own versions.',
      ko: '한 번 찾고 끝나던 검색이 여러 단계의 조사로 바뀌었고, 다른 회사들도 비슷한 기능을 냈습니다.',
    },
    from: [
      {
        id: 'gemini-1m',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://blog.google/products/gemini/google-gemini-deep-research/',
        note: {
          en: 'Uses the 1M-token context to write its reports',
          ko: '100만 토큰 컨텍스트를 활용해 보고서 작성',
        },
      },
      {
        id: 'rag',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Retrieval turned into an iterative loop',
          ko: '검색을 반복하는 과정으로 확장',
        },
      },
      {
        id: 'react',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Alternates searching and reasoning',
          ko: '검색과 추론을 번갈아 수행',
        },
      },
    ],
    sources: [
      {
        title: 'Gemini Deep Research',
        url: 'https://blog.google/products/gemini/google-gemini-deep-research/',
      },
    ],
    posts: [],
  },
  {
    id: 'deepseek-v3',
    name: 'DeepSeek-V3',
    date: '2024-12-26',
    lane: 'models',
    by: 'DeepSeek',
    weight: 2,
    what: {
      en: 'An open 671B mixture-of-experts model with 37B active per token.',
      ko: '6,710억 매개변수 중 토큰마다 370억 개만 켜는 공개 MoE 모델입니다.',
    },
    why: {
      en: 'Its reported 2.8M GPU-hours of training challenged assumptions about what frontier-class models cost.',
      ko: '학습에 약 280만 GPU 시간을 썼다고 밝혀, 최상위권 모델의 비용에 대한 통념을 흔들었습니다.',
    },
    from: [],
    sources: [
      {
        title: 'DeepSeek-V3 Technical Report',
        url: 'https://arxiv.org/abs/2412.19437',
      },
      {
        title: 'DeepSeek change log',
        url: 'https://api-docs.deepseek.com/updates',
      },
    ],
    posts: [],
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek-R1',
    date: '2025-01-20',
    lane: 'models',
    by: 'DeepSeek',
    weight: 3,
    what: {
      en: 'An open-weight reasoning model trained largely by reinforcement learning on top of DeepSeek-V3.',
      ko: 'DeepSeek-V3를 바탕으로, 주로 강화학습을 써서 만든 공개 추론 모델입니다.',
    },
    why: {
      en: 'It published a recipe for reasoning models and distilled them into small Qwen and Llama models that others could run.',
      ko: '추론 모델을 만드는 방법을 공개했고, 직접 돌릴 수 있는 작은 Qwen·Llama 모델로도 증류했습니다.',
    },
    from: [
      {
        id: 'deepseek-v3',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/html/2501.12948v1',
        note: {
          en: 'V3-Base as the starting model',
          ko: 'V3-Base에서 출발',
        },
      },
      {
        id: 'grpo',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/html/2501.12948v1',
        note: {
          en: 'GRPO as the RL algorithm',
          ko: '강화학습 알고리즘으로 사용',
        },
      },
      {
        id: 'o1',
        relation: 'response',
        evidence: 'documented',
        source: 'https://arxiv.org/html/2501.12948v1',
        note: {
          en: 'open reasoning model benchmarked against o1',
          ko: 'o1과 비교한 공개 추론 모델',
        },
      },
      {
        id: 'qwen2-5',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/html/2501.12948v1',
        note: {
          en: 'Base of its smaller distilled models',
          ko: '작은 증류판의 바탕 모델',
        },
      },
    ],
    sources: [
      {
        title: 'DeepSeek-R1 paper',
        url: 'https://arxiv.org/html/2501.12948v1',
      },
      {
        title: 'DeepSeek change log',
        url: 'https://api-docs.deepseek.com/updates',
      },
    ],
    posts: [],
  },
  {
    id: 'vibe-coding',
    name: 'Vibe coding',
    date: '2025-02-02',
    lane: 'agents',
    by: 'Andrej Karpathy',
    weight: 1,
    what: {
      en: 'A name for building software by prompting and accepting the output without reading the code closely.',
      ko: '코드를 자세히 읽지 않고 프롬프트와 결과만 보며 소프트웨어를 만드는 방식을 부르는 말입니다.',
    },
    why: {
      en: 'It gave the new habit a name and started the argument about where code review still matters.',
      ko: '새로운 습관에 이름이 생겼고, 코드 리뷰가 어디까지 필요한지를 두고 논쟁이 시작되었습니다.',
    },
    from: [
      {
        id: 'cursor-agent',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://x.com/karpathy/status/1886192184808149383',
        note: {
          en: 'Editor agents made hands-off building possible',
          ko: '편집기 에이전트가 가능하게 한 습관',
        },
      },
    ],
    sources: [
      {
        title: 'Vibe coding (Wikipedia)',
        url: 'https://en.wikipedia.org/wiki/Vibe_coding',
      },
    ],
    posts: [],
  },
  {
    id: 'claude-3-7-sonnet',
    name: 'Claude 3.7 Sonnet',
    date: '2025-02-24',
    lane: 'models',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'A hybrid reasoning model that answers instantly or thinks longer, with an API-set thinking budget.',
      ko: '바로 답할 수도, 더 오래 생각할 수도 있는 하이브리드 추론 모델입니다. API에서 생각에 쓸 토큰 수를 지정합니다.',
    },
    why: {
      en: 'Reasoning became a dial on one model instead of a separate model line.',
      ko: '추론 전용 모델을 따로 고르지 않고, 한 모델 안에서 추론의 정도를 조절합니다.',
    },
    from: [
      {
        id: 'o1',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'extended thinking merged into a general model',
          ko: '긴 추론을 일반 모델에 통합',
        },
      },
      {
        id: 'claude-3-5-sonnet',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/news/claude-3-7-sonnet',
        note: {
          en: 'successor in the Sonnet line',
          ko: 'Sonnet 계열의 후속',
        },
      },
    ],
    sources: [
      {
        title: 'Claude 3.7 Sonnet',
        url: 'https://www.anthropic.com/news/claude-3-7-sonnet',
      },
    ],
    posts: [],
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    date: '2025-02-24',
    lane: 'agents',
    by: 'Anthropic',
    weight: 3,
    what: {
      en: 'A coding agent that runs in the terminal, reading and editing files, running tests and using git.',
      ko: '터미널에서 파일을 읽고 고치고, 테스트와 git까지 실행하는 코딩 에이전트입니다.',
    },
    why: {
      en: 'The terminal became a main home for coding agents, scriptable and composable with existing developer tools.',
      ko: '코딩 에이전트가 편집기 밖 터미널로 나오면서, 기존 개발 도구와 엮거나 스크립트로 돌리기 쉬워졌습니다.',
    },
    from: [
      {
        id: 'claude-3-7-sonnet',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/news/claude-3-7-sonnet',
        note: {
          en: 'Launched together with this model',
          ko: '이 모델과 함께 공개',
        },
      },
    ],
    sources: [
      {
        title: 'Claude 3.7 Sonnet and Claude Code',
        url: 'https://www.anthropic.com/news/claude-3-7-sonnet',
      },
    ],
    posts: ['2026-06-29-opencode-architecture', '2026-05-17-qwen-code-architecture'],
  },
  {
    id: 'agentic-search',
    name: 'Agentic search',
    date: '2025-02-24',
    lane: 'context',
    by: 'Anthropic (Claude Code)',
    weight: 2,
    what: {
      en: 'A coding agent finds what it needs with glob, grep and file reads instead of a prebuilt embedding index.',
      ko: '미리 만든 임베딩 색인 대신 glob, grep, 파일 읽기로 필요한 코드를 찾는 방식입니다.',
    },
    why: {
      en: "Claude Code's team dropped their early RAG index for it, accepting more tokens and latency to avoid stale indexes and security issues.",
      ko: 'Claude Code 팀은 처음에 쓰던 RAG 색인을 이 방식으로 바꿨습니다. 토큰과 시간을 더 쓰는 대신 색인이 낡는 문제와 보안 문제를 피했습니다.',
    },
    from: [
      {
        id: 'vector-db',
        relation: 'response',
        evidence: 'documented',
        source: 'https://www.latent.space/p/claude-code',
        note: {
          en: 'Replaces the embedding index for code',
          ko: '코드 검색에서 임베딩 색인을 대체',
        },
      },
      {
        id: 'claude-code',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.latent.space/p/claude-code',
        note: {
          en: 'Shipped inside the Claude Code CLI',
          ko: 'Claude Code에 탑재',
        },
      },
    ],
    sources: [
      {
        title: 'Latent Space: Claude Code',
        url: 'https://www.latent.space/p/claude-code',
      },
      {
        title: 'Claude 3.7 Sonnet and Claude Code',
        url: 'https://www.anthropic.com/news/claude-3-7-sonnet',
      },
    ],
    posts: [],
  },
  {
    id: 'playwright-mcp',
    name: 'Playwright MCP',
    date: '2025-03',
    lane: 'agents',
    by: 'Microsoft',
    weight: 1,
    what: {
      en: 'A server that lets agents drive a browser through structured accessibility snapshots instead of screenshots.',
      ko: '에이전트가 스크린샷 대신 접근성 트리로 브라우저를 조작하게 해 주는 서버입니다.',
    },
    why: {
      en: 'Browser checking became a plug-in tool for coding agents; its makers now also point them to a leaner CLI plus skills.',
      ko: '코딩 에이전트가 자기가 만든 화면을 브라우저에서 직접 확인합니다. 지금은 개발팀이 더 가벼운 CLI와 스킬도 권합니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://github.com/microsoft/playwright-mcp',
        note: {
          en: 'Exposes browser control as MCP tools',
          ko: '브라우저 조작을 MCP 도구로 제공',
        },
      },
      {
        id: 'computer-use',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Text structure instead of pixels',
          ko: '픽셀 대신 텍스트 구조를 사용',
        },
      },
    ],
    sources: [
      {
        title: 'Playwright MCP repository',
        url: 'https://github.com/microsoft/playwright-mcp',
      },
    ],
    posts: ['2026-04-09-agent-browser-architecture', '2026-04-16-browser-automation-comparison'],
  },
  {
    id: 'gpt4o-image',
    name: '4o image generation',
    date: '2025-03-25',
    lane: 'media',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'Image generation built natively into GPT-4o.',
      ko: 'GPT-4o에 내장된 이미지 생성 기능입니다.',
    },
    why: {
      en: 'Readable text in images and conversational editing turned image generation into an everyday chat feature.',
      ko: '이미지 속 글자가 읽을 만해지고 대화로 고칠 수도 있게 되면서, 채팅에서 이미지를 만드는 일이 흔해졌습니다.',
    },
    from: [
      {
        id: 'gpt-4o',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-4o-image-generation/',
        note: {
          en: 'Added as a native feature of the model',
          ko: '같은 모델의 기본 기능으로 추가',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing 4o image generation',
        url: 'https://openai.com/index/introducing-4o-image-generation/',
      },
    ],
    posts: [],
  },
  {
    id: 'a2a',
    name: 'A2A',
    date: '2025-04-09',
    lane: 'protocols',
    by: 'Google',
    weight: 1,
    what: {
      en: 'The Agent2Agent protocol for separate agents to discover, message and coordinate with each other.',
      ko: '서로 다른 에이전트가 상대를 찾고 메시지를 주고받으며 협력하는 프로토콜입니다.',
    },
    why: {
      en: "It split the stack in two: MCP for an agent's tools, A2A for talking to other agents.",
      ko: '에이전트의 도구 연결은 MCP, 에이전트 사이의 대화는 A2A라는 역할 구분이 생겼습니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'response',
        evidence: 'documented',
        source: 'https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/',
        note: {
          en: 'Positioned as a complement to MCP',
          ko: 'MCP를 보완하는 역할로 발표',
        },
      },
    ],
    sources: [
      {
        title: 'A2A announcement',
        url: 'https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/',
      },
    ],
    posts: [],
  },
  {
    id: 'codex-cli',
    name: 'Codex CLI',
    date: '2025-04-16',
    lane: 'agents',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'An open-source coding agent that runs locally in the terminal.',
      ko: '내 컴퓨터의 터미널에서 도는 오픈소스 코딩 에이전트입니다.',
    },
    why: {
      en: 'A second major lab adopted the terminal agent form, with source that others could read and fork.',
      ko: 'OpenAI도 터미널 에이전트를 내놓았고, 소스가 공개되어 누구나 읽고 고쳐 쓸 수 있습니다.',
    },
    from: [
      {
        id: 'claude-code',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Same terminal agent form',
          ko: '같은 터미널 에이전트 형태',
        },
      },
    ],
    sources: [
      {
        title: 'OpenAI debuts Codex CLI (TechCrunch)',
        url: 'https://techcrunch.com/2025/04/16/openai-debuts-codex-cli-an-open-source-coding-tool-for-terminals',
      },
    ],
    posts: [],
  },
  {
    id: 'codex-cloud',
    name: 'Cloud coding agents',
    date: '2025-05-16',
    lane: 'agents',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'Codex in the cloud runs many coding tasks in parallel, each in its own sandbox with the repository.',
      ko: '작업마다 저장소를 담은 샌드박스를 따로 두고, 여러 코딩 작업을 병렬로 돌리는 클라우드 버전 Codex입니다.',
    },
    why: {
      en: 'Background delegation that ends in a proposed pull request became a standard way to work.',
      ko: '작업을 백그라운드로 맡기고 결과를 풀 리퀘스트로 받는 방식이 널리 퍼졌습니다.',
    },
    from: [
      {
        id: 'devin',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Asynchronous task delegation in a sandbox',
          ko: '샌드박스에 작업을 맡기는 비동기 방식',
        },
      },
      {
        id: 'codex-cli',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Shares the Codex name; runs tasks in the cloud',
          ko: 'Codex 이름을 잇는 클라우드 실행 에이전트',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing Codex',
        url: 'https://openai.com/index/introducing-codex/?video=1084810891',
      },
    ],
    posts: [],
  },
  {
    id: 'veo-3',
    name: 'Veo 3',
    date: '2025-05-20',
    lane: 'media',
    by: 'Google',
    weight: 2,
    what: {
      en: 'A video model that generates sound and dialogue together with the picture.',
      ko: '화면과 함께 소리와 대사까지 만드는 영상 모델입니다.',
    },
    why: {
      en: "Joint audio-video became expected, as in ByteDance's Seedance 2.0 and the open-weight LTX-2 in early 2026.",
      ko: '영상을 만들고 소리를 따로 입히던 과정이 하나로 합쳐졌습니다. 2026년 초 Seedance 2.0과 공개 모델 LTX-2도 이 흐름을 따랐습니다.',
    },
    from: [
      {
        id: 'sora',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Text-to-video, now with native audio',
          ko: '텍스트로 만드는 영상에 소리를 더함',
        },
      },
    ],
    sources: [
      {
        title: 'Veo 3 announcement',
        url: 'https://blog.google/innovation-and-ai/products/generative-media-models-io-2025/',
      },
      {
        title: 'LTX-2 paper',
        url: 'https://arxiv.org/abs/2601.03233',
      },
    ],
    posts: [],
  },
  {
    id: 'context-engineering',
    name: 'Context engineering',
    date: '2025-06-27',
    lane: 'context',
    by: 'Community (Lütke, Karpathy)',
    weight: 3,
    what: {
      en: 'The practice of deciding everything a model sees: instructions, documents, tool results, memory and history.',
      ko: '지침, 문서, 도구 결과, 기억, 대화 기록 등 모델이 보는 모든 것을 설계하는 일입니다.',
    },
    why: {
      en: 'Attention moved from prompt wording to context budgets, compaction and note files, partly because quality drops as input grows (context rot).',
      ko: '관심이 프롬프트 문구에서 컨텍스트 예산, 압축, 메모 파일로 옮겨 갔습니다. 입력이 길어지면 품질이 떨어지는 현상(context rot)도 이유였습니다.',
    },
    from: [
      {
        id: 'agentic-search',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
        note: {
          en: 'Just-in-time file retrieval is a core tactic',
          ko: '필요할 때 파일을 찾아 읽는 전략',
        },
      },
      {
        id: 'memgpt',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Keep memory outside the window',
          ko: '기억을 컨텍스트 밖에 보관',
        },
      },
      {
        id: 'prompt-caching',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus',
        note: {
          en: 'Stable prefixes shape context layout',
          ko: '앞부분을 고정하는 배치',
        },
      },
    ],
    sources: [
      {
        title: 'Simon Willison on the term',
        url: 'https://simonwillison.net/2025/Jun/27/context-engineering/',
      },
      {
        title: 'Effective context engineering for AI agents',
        url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
      },
    ],
    posts: [],
  },
  {
    id: 'kimi-k2',
    name: 'Kimi K2',
    date: '2025-07-11',
    lane: 'models',
    by: 'Moonshot AI',
    weight: 1,
    what: {
      en: 'An open 1T-parameter mixture-of-experts model post-trained for agent work with synthetic data and RL in environments.',
      ko: '합성 데이터와 환경 상호작용 기반 강화학습으로 에이전트 작업을 훈련한 1조 매개변수 공개 MoE 모델입니다.',
    },
    why: {
      en: 'Open-weight training shifted toward tool use and agentic RL, not only chat and math.',
      ko: '공개 모델의 학습 목표가 대화와 수학에서 도구 사용과 에이전트 작업으로 넓어졌습니다.',
    },
    from: [
      {
        id: 'deepseek-v3',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2507.20534',
        note: {
          en: 'large sparse MoE design',
          ko: '대규모 희소 MoE 설계',
        },
      },
      {
        id: 'rlvr',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2507.20534',
        note: {
          en: 'Uses verifiable-reward RL (RLVR)',
          ko: '검증 가능 보상 RL(RLVR) 활용',
        },
      },
    ],
    sources: [
      {
        title: 'Kimi K2: Open Agentic Intelligence',
        url: 'https://arxiv.org/abs/2507.20534',
      },
      {
        title: 'Moonshot AI releases Kimi K2 (TechTarget)',
        url: 'https://www.techtarget.com/searchenterpriseai/news/366627679/China-startup-Moonshot-AI-rivals-US-with-cheap-open-model',
      },
    ],
    posts: [],
  },
  {
    id: 'ralph-loop',
    name: 'Ralph loop',
    date: '2025-07-14',
    lane: 'agents',
    by: 'Geoffrey Huntley',
    weight: 1,
    what: {
      en: 'A shell loop that feeds the same prompt to a coding agent again and again, one task per pass.',
      ko: '같은 프롬프트를 코딩 에이전트에 계속 다시 넣어 한 번에 한 작업씩 시키는 셸 반복문입니다.',
    },
    why: {
      en: 'It showed that fresh context plus repetition can carry long unattended work, an early form of loop-driven agents.',
      ko: '새 컨텍스트로 반복하는 것만으로도 긴 무인 작업이 가능하다는 것을 보여 주었습니다.',
    },
    from: [
      {
        id: 'claude-code',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://ghuntley.com/ralph/',
        note: {
          en: 'Loops a scriptable terminal agent',
          ko: '스크립트로 돌릴 수 있는 터미널 에이전트를 반복',
        },
      },
    ],
    sources: [
      {
        title: 'Ralph Wiggum as a software engineer',
        url: 'https://ghuntley.com/ralph/',
      },
    ],
    posts: [],
  },
  {
    id: 'agents-md',
    name: 'AGENTS.md',
    date: '2025-08',
    lane: 'protocols',
    by: 'OpenAI and others',
    weight: 2,
    what: {
      en: 'A plain Markdown file that tells coding agents how to work in a project. Codex read it from May 2025; in August it became a format shared across tools.',
      ko: '코딩 에이전트에게 이 프로젝트에서 일하는 법을 알려 주는 마크다운 파일입니다. 2025년 5월부터 Codex가 읽었고, 8월에는 여러 도구가 함께 쓰는 형식으로 넓어졌습니다.',
    },
    why: {
      en: 'Project guidance could be written once and read by many agents.',
      ko: '프로젝트 지침을 한 번만 쓰면 여러 에이전트가 함께 읽습니다.',
    },
    from: [
      {
        id: 'codex-cloud',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-codex/',
        note: {
          en: 'Codex already read AGENTS.md files',
          ko: 'Codex가 이미 읽던 파일',
        },
      },
    ],
    sources: [
      {
        title: 'agents.md',
        url: 'https://agents.md/',
      },
      {
        title: 'Agentic AI Foundation formation',
        url: 'https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation',
      },
      {
        title: 'Introducing Codex (OpenAI)',
        url: 'https://openai.com/index/introducing-codex/',
      },
    ],
    posts: [],
  },
  {
    id: 'genie-3',
    name: 'Genie 3',
    date: '2025-08-05',
    lane: 'media',
    by: 'Google DeepMind',
    weight: 2,
    what: {
      en: 'A world model that generates an explorable environment in real time from a text prompt.',
      ko: '텍스트로 설명한 환경을 실시간으로 만들어 돌아다닐 수 있게 하는 월드 모델입니다.',
    },
    why: {
      en: 'Generated video became interactive; Genie 4 added native audio and dialogue in October 2026.',
      ko: '생성한 영상을 보는 데 그치지 않고 그 안을 돌아다닙니다. 2026년 10월 Genie 4는 소리와 대사를 더했습니다.',
    },
    from: [],
    sources: [
      {
        title: 'Genie 3',
        url: 'https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/',
      },
      {
        title: 'Genie 4',
        url: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/introducing-genie-4/',
      },
    ],
    posts: [],
  },
  {
    id: 'gpt-5',
    name: 'GPT-5',
    date: '2025-08-07',
    lane: 'models',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'A system that routes each request between a fast model and a deeper thinking model.',
      ko: '각 요청을 빠른 모델과 깊이 생각하는 모델 중 하나로 보내는 시스템입니다.',
    },
    why: {
      en: 'Users no longer had to choose between a chat model and a reasoning model in ChatGPT.',
      ko: 'ChatGPT 사용자가 대화용과 추론용 모델을 직접 고르지 않아도 됩니다.',
    },
    from: [
      {
        id: 'o1',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: "Carries on OpenAI's reasoning models as GPT-5 thinking",
          ko: 'OpenAI 추론 모델의 흐름을 GPT-5 thinking으로 이음',
        },
      },
      {
        id: 'gpt-4o',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/introducing-gpt-5/',
        note: {
          en: 'successor default model in ChatGPT',
          ko: 'ChatGPT 기본 모델의 후속',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing GPT-5',
        url: 'https://openai.com/index/introducing-gpt-5/',
      },
    ],
    posts: [],
  },
  {
    id: 'nano-banana',
    name: 'Nano Banana',
    date: '2025-08-26',
    lane: 'media',
    by: 'Google',
    weight: 2,
    what: {
      en: 'Gemini 2.5 Flash Image, an image model for editing by instruction.',
      ko: '말로 지시해 이미지를 고치는 모델로, 정식 이름은 Gemini 2.5 Flash Image입니다.',
    },
    why: {
      en: 'Keeping the same character across edits and merging several photos became ordinary requests.',
      ko: '여러 번 고쳐도 같은 인물을 유지하고, 사진 여러 장도 하나로 합칩니다.',
    },
    from: [
      {
        id: 'gpt4o-image',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Conversational editing with character consistency',
          ko: '캐릭터 일관성을 갖춘 대화형 편집',
        },
      },
    ],
    sources: [
      {
        title: 'Gemini 2.5 Flash Image',
        url: 'https://developers.googleblog.com/en/introducing-gemini-2-5-flash-image/',
      },
    ],
    posts: [],
  },
  {
    id: 'acp',
    name: 'Agent Client Protocol',
    date: '2025-08-27',
    lane: 'protocols',
    by: 'Zed',
    weight: 1,
    what: {
      en: 'A protocol that lets code editors and coding agents from different makers work together.',
      ko: '코드 편집기와 코딩 에이전트를 만든 회사가 달라도 함께 쓰게 해 주는 프로토콜입니다.',
    },
    why: {
      en: 'Developers could switch agents without switching editors, much as LSP did for language tooling.',
      ko: '언어 도구에서 LSP가 그랬듯이, 편집기는 그대로 두고 에이전트만 바꿔 쓸 수 있습니다.',
    },
    from: [
      {
        id: 'claude-code',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Terminal agents needed a shared editor interface',
          ko: '터미널 에이전트에 필요했던 공통 편집기 연결',
        },
      },
    ],
    sources: [
      {
        title: 'Bring your own agent to Zed',
        url: 'https://zed.dev/blog/bring-your-own-agent-to-zed',
      },
    ],
    posts: [],
  },
  {
    id: 'spec-kit',
    name: 'Spec-driven dev',
    date: '2025-09-02',
    lane: 'agents',
    by: 'GitHub',
    weight: 1,
    what: {
      en: 'A toolkit that has agents work from a written specification, then a plan and task list.',
      ko: '명세를 먼저 쓰고 계획과 작업 목록을 거쳐 에이전트가 일하게 하는 도구입니다.',
    },
    why: {
      en: 'It offered a disciplined alternative to prompt-and-hope, with the spec as the source of truth.',
      ko: '프롬프트만 던져 놓고 결과를 기대하는 대신, 명세를 기준으로 삼는 작업 방식을 제시했습니다.',
    },
    from: [
      {
        id: 'vibe-coding',
        relation: 'response',
        evidence: 'documented',
        source:
          'https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/',
        note: {
          en: 'Written intent instead of vibes',
          ko: '느낌 대신 글로 적은 의도',
        },
      },
      {
        id: 'claude-code',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/',
        note: {
          en: 'Drives existing coding agents',
          ko: '기존 코딩 에이전트에 일을 맡김',
        },
      },
    ],
    sources: [
      {
        title: 'Spec-driven development with Spec Kit',
        url: 'https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/',
      },
    ],
    posts: ['2026-06-01-spec-kit-vs-superpowers'],
  },
  {
    id: 'agent-skills',
    name: 'Agent Skills',
    date: '2025-10-16',
    lane: 'protocols',
    by: 'Anthropic',
    weight: 3,
    what: {
      en: 'Folders of instructions, scripts and resources that an agent loads only when a task needs them.',
      ko: '작업에 필요할 때만 에이전트가 읽어 들이는 지침·스크립트·자료 폴더입니다.',
    },
    why: {
      en: 'Know-how became a portable package that saves context; it was opened as a standard in December 2025.',
      ko: '노하우를 꾸러미로 묶어 여러 에이전트에서 다시 쓰고 컨텍스트도 아낍니다. 2025년 12월에는 개방형 표준으로 공개되었습니다.',
    },
    from: [
      {
        id: 'claude-code',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
        note: {
          en: 'Relies on an agent with files and code execution',
          ko: '파일 접근과 코드 실행이 가능한 에이전트가 전제',
        },
      },
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
        note: {
          en: 'Adds procedure on top of tool access',
          ko: '도구 접근 위에 절차를 더함',
        },
      },
      {
        id: 'context-engineering',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Load knowledge only when needed',
          ko: '필요할 때만 지식을 읽는 방식',
        },
      },
    ],
    sources: [
      {
        title: 'Equipping agents with Agent Skills',
        url: 'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
      },
    ],
    posts: ['2026-04-18-superpowers-architecture', '2026-07-03-skillspector-architecture'],
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    date: '2025-11',
    lane: 'agents',
    by: 'Peter Steinberger',
    weight: 3,
    what: {
      en: 'An open-source personal assistant that runs on your own machine and is reached through chat apps.',
      ko: '내 컴퓨터에서 돌리고 메신저로 대화하는 오픈소스 개인 비서입니다.',
    },
    why: {
      en: 'It popularized the always-on agent with its own tools and memory, and vendors soon shipped similar products.',
      ko: '도구와 기억을 가진 상시 가동 에이전트를 널리 알렸고, 곧 여러 회사가 비슷한 제품을 냈습니다.',
    },
    from: [
      {
        id: 'agent-skills',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://docs.openclaw.ai/tools/skills',
        note: {
          en: 'Extends itself through skills',
          ko: '스킬로 스스로 기능을 확장',
        },
      },
    ],
    sources: [
      {
        title: 'OpenClaw repository',
        url: 'https://github.com/openclaw/openclaw',
      },
      {
        title: 'OpenClaw creator joins OpenAI (TechCrunch)',
        url: 'https://techcrunch.com/2026/02/15/openclaw-creator-peter-steinberger-joins-openai/',
      },
    ],
    posts: [
      '2026-03-11-openclaw-architecture',
      '2026-03-13-nanoclaw-architecture',
      '2026-05-13-hermes-agent-architecture',
    ],
  },
  {
    id: 'gemini-3',
    name: 'Gemini 3',
    date: '2025-11-18',
    lane: 'models',
    by: 'Google',
    weight: 2,
    what: {
      en: "Google's flagship multimodal reasoning model with a 1M-token context and a Deep Think mode.",
      ko: '100만 토큰 컨텍스트와 Deep Think 모드를 갖춘 구글의 멀티모달 추론 모델입니다.',
    },
    why: {
      en: 'Google shipped it straight into Search, the Gemini app and its Antigravity coding platform, raising pressure on rivals.',
      ko: '구글은 이 모델을 검색, Gemini 앱, 코딩 플랫폼 Antigravity에 바로 넣었습니다.',
    },
    from: [
      {
        id: 'o1',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'extended reasoning mode',
          ko: '더 오래 생각하는 추론 모드',
        },
      },
    ],
    sources: [
      {
        title: 'A new era of intelligence with Gemini 3',
        url: 'https://blog.google/products/gemini/gemini-3/',
      },
    ],
    posts: [],
  },
  {
    id: 'aaif',
    name: 'Agentic AI Foundation',
    date: '2025-12-09',
    lane: 'protocols',
    by: 'Linux Foundation',
    weight: 2,
    what: {
      en: 'A vendor-neutral foundation launched with MCP, AGENTS.md and goose as founding projects.',
      ko: 'MCP, AGENTS.md, goose를 창립 프로젝트로 삼아 출범한 중립 재단입니다.',
    },
    why: {
      en: 'Key agent conventions left single-vendor control; by October 2026 it also hosted A2A and Agent Skills.',
      ko: '에이전트의 핵심 규약이 한 회사의 손을 떠났습니다. 2026년에는 A2A와 Agent Skills도 합류했습니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation',
        note: {
          en: 'MCP donated as a founding project',
          ko: '창립 프로젝트로 기증',
        },
      },
      {
        id: 'agents-md',
        relation: 'lineage',
        evidence: 'documented',
        source:
          'https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation',
        note: {
          en: 'AGENTS.md donated as a founding project',
          ko: '창립 프로젝트로 기증',
        },
      },
    ],
    sources: [
      {
        title: 'AAIF formation',
        url: 'https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation',
      },
      {
        title: 'AAIF adds four projects (Oct 2026)',
        url: 'https://www.linuxfoundation.org/press/agentic-ai-foundation-announces-four-new-projects-agent-skills-open-responses-openenv-and-opensandbox',
      },
    ],
    posts: [],
  },
  {
    id: 'code-graphs',
    name: 'Code graphs',
    date: '2026-01-18',
    lane: 'context',
    by: 'Open source (CodeGraph, Graphify)',
    weight: 1,
    what: {
      en: 'Tools that parse a repository into a graph of symbols and calls that agents can query. Dated by the creation of the CodeGraph repository.',
      ko: '저장소를 심볼과 호출 관계의 그래프로 만들어 에이전트가 질의하게 하는 도구들입니다. 날짜는 CodeGraph 저장소가 만들어진 날입니다.',
    },
    why: {
      en: "They cut blind file-by-file exploration and became very popular in 2026; Aider's repo map (2023) was an early form.",
      ko: '관련 코드를 찾을 때 파일을 하나씩 여는 횟수를 줄여 2026년에 큰 인기를 얻었습니다. 2023년 Aider의 저장소 맵(repo map)이 초기 형태입니다.',
    },
    from: [
      {
        id: 'agentic-search',
        relation: 'response',
        evidence: 'documented',
        source: 'https://github.com/Graphify-Labs/graphify',
        note: {
          en: 'Query a graph instead of repeated grepping',
          ko: 'grep을 반복하는 대신 그래프에 질의',
        },
      },
    ],
    sources: [
      {
        title: 'Graphify repository',
        url: 'https://github.com/Graphify-Labs/graphify',
      },
      {
        title: 'Aider repo map',
        url: 'https://aider.chat/2023/10/22/repomap.html',
      },
      {
        title: 'CodeGraph repository (dated entry)',
        url: 'https://github.com/colbymchenry/codegraph',
      },
    ],
    posts: ['2026-06-04-codegraph-architecture', '2026-06-04-semble-architecture'],
  },
  {
    id: 'mcp-apps',
    name: 'MCP Apps',
    date: '2026-01-26',
    lane: 'protocols',
    by: 'MCP project',
    weight: 1,
    what: {
      en: 'The first official MCP extension, letting tools return interactive interfaces inside the conversation.',
      ko: '대화창 안에 사용자가 조작할 수 있는 화면을 띄우는 첫 공식 MCP 확장입니다.',
    },
    why: {
      en: 'One UI can run in several chat and editor clients without client-specific code.',
      ko: '클라이언트마다 코드를 따로 짜지 않아도 같은 화면을 여러 채팅 앱과 편집기에서 쓸 수 있습니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/',
        note: {
          en: 'Extension of the core protocol',
          ko: '핵심 프로토콜의 확장',
        },
      },
    ],
    sources: [
      {
        title: 'MCP Apps announcement',
        url: 'https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/',
      },
    ],
    posts: [],
  },
  {
    id: 'ai-builds-ai',
    name: 'AI helps build AI',
    date: '2026-02-05',
    lane: 'training',
    by: 'OpenAI, Anthropic',
    weight: 2,
    what: {
      en: 'Labs use their own models and agents to debug training, run experiments and check evaluations.',
      ko: 'AI 연구소가 자사 모델과 에이전트로 학습 디버깅, 실험, 평가 점검을 하는 흐름입니다.',
    },
    why: {
      en: 'It became a stated safety issue: in December 2026 Anthropic piloted a 14-day waiting period in which a new model could be used for safety work but not capabilities research.',
      ko: '안전 문제로도 다뤄집니다. 2026년 12월 Anthropic은 새 모델을 14일 동안 안전 연구에는 쓰되 성능 연구에는 쓰지 않는 대기 기간을 시범 운영했습니다.',
    },
    from: [
      {
        id: 'codex-cloud',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Coding agents used to build models at their own labs',
          ko: '코딩 에이전트를 자사 모델 개발에 사용',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing GPT-5.3-Codex',
        url: 'https://openai.com/index/introducing-gpt-5-3-codex/',
      },
      {
        title: 'Piloting a speed limit on AI self-improvement',
        url: 'https://www.anthropic.com/news/piloting-a-speed-limit',
      },
    ],
    posts: [],
  },
  {
    id: 'adaptive-thinking',
    name: 'Adaptive thinking',
    date: '2026-02-05',
    lane: 'training',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'The model decides for itself whether and how much to think, guided by an effort setting.',
      ko: '생각할지 말지, 얼마나 할지를 모델이 스스로 정하고 사용자는 노력 수준만 고릅니다.',
    },
    why: {
      en: 'Manual thinking budgets were deprecated and later removed on newer Claude models.',
      ko: '생각의 양을 토큰 수로 지정하던 방식은 권장 대상에서 빠졌고, 이후 Claude 모델에서는 사라졌습니다.',
    },
    from: [
      {
        id: 'claude-3-7-sonnet',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/news/claude-opus-4-6',
        note: {
          en: 'replaces the on/off extended thinking switch',
          ko: '켜고 끄던 확장 사고를 대체',
        },
      },
    ],
    sources: [
      {
        title: 'Claude Opus 4.6',
        url: 'https://www.anthropic.com/news/claude-opus-4-6',
      },
      {
        title: 'Claude Platform release notes',
        url: 'https://platform.claude.com/docs/en/release-notes/overview',
      },
    ],
    posts: [],
  },
  {
    id: 'harness-engineering',
    name: 'Harness engineering',
    date: '2026-02-05',
    lane: 'agents',
    by: 'M. Hashimoto, OpenAI',
    weight: 2,
    what: {
      en: 'The practice of improving the instructions, tools and checks around an agent so it stops repeating mistakes.',
      ko: '에이전트가 같은 실수를 반복하지 않도록 지침, 도구, 검사를 고쳐 나가는 일입니다.',
    },
    why: {
      en: "Effort shifted from prompting and writing code to designing the agent's environment and feedback loops.",
      ko: '프롬프트와 코드를 쓰던 노력이 에이전트의 작업 환경과 피드백 구조를 설계하는 쪽으로 옮겨 갔습니다.',
    },
    from: [
      {
        id: 'agents-md',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://mitchellh.com/writing/my-ai-adoption-journey',
        note: {
          en: 'Instruction file updated after each failure',
          ko: '실패할 때마다 지침 파일을 갱신',
        },
      },
      {
        id: 'codex-cli',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://openai.com/index/harness-engineering/',
        note: {
          en: 'OpenAI built a product entirely with Codex',
          ko: 'OpenAI가 Codex만으로 제품을 제작',
        },
      },
      {
        id: 'context-engineering',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'From what the model sees to its whole environment',
          ko: '모델이 보는 것에서 작업 환경 전체로',
        },
      },
    ],
    sources: [
      {
        title: 'My AI adoption journey',
        url: 'https://mitchellh.com/writing/my-ai-adoption-journey',
      },
      {
        title: 'Harness engineering (OpenAI)',
        url: 'https://openai.com/index/harness-engineering/',
      },
    ],
    posts: [],
  },
  {
    id: 'agent-teams',
    name: 'Multi-agent teams',
    date: '2026-02-05',
    lane: 'agents',
    by: 'Anthropic',
    weight: 2,
    what: {
      en: 'Claude Code feature where a lead session coordinates parallel agents that share tasks and message each other.',
      ko: '작업을 공유하고 메시지를 주고받는 여러 에이전트를 리드 세션이 조율하는 Claude Code 기능입니다.',
    },
    why: {
      en: 'Orchestration moved from user-built tools into the product. Gas Town, an experiment from January 2026, had already shown the problems of running dozens of agents: roles, persistent tasks, merging.',
      ko: '사용자가 직접 만들던 오케스트레이션이 제품 안으로 들어왔습니다. 2026년 1월에 나온 실험 프로젝트 Gas Town은 에이전트 수십 개를 함께 돌릴 때 생기는 역할 분담, 작업 상태 유지, 병합 문제를 먼저 드러냈습니다.',
    },
    from: [
      {
        id: 'claude-code',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://www.anthropic.com/news/claude-opus-4-6',
        note: {
          en: 'Multiple coordinated Claude Code sessions',
          ko: '여러 Claude Code 세션의 협업',
        },
      },
    ],
    sources: [
      {
        title: 'Claude Opus 4.6 and agent teams',
        url: 'https://www.anthropic.com/news/claude-opus-4-6',
      },
      {
        title: 'Dynamic workflows in Claude Code',
        url: 'https://claude.com/resources/articles/introducing-dynamic-workflows-in-claude-code',
      },
      {
        title: 'Gas Town repository',
        url: 'https://github.com/gastownhall/gastown',
      },
    ],
    posts: ['2026-05-17-ruflo-architecture', '2026-04-13-beads-architecture'],
  },
  {
    id: 'webmcp',
    name: 'WebMCP',
    date: '2026-02-10',
    lane: 'protocols',
    by: 'Google, Microsoft / W3C',
    weight: 1,
    what: {
      en: 'A proposed browser API for web pages to expose structured tools to agents, shown in a Chrome early preview.',
      ko: '웹 페이지가 에이전트에게 구조화된 도구를 직접 내어 주는 브라우저 API 제안입니다.',
    },
    why: {
      en: 'Sites get a way to offer actions directly instead of being scraped or clicked; still a proposal.',
      ko: '에이전트가 화면을 긁거나 클릭하지 않아도 사이트가 제공하는 기능을 바로 호출할 수 있습니다. 아직 제안 단계입니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://github.com/webmachinelearning/webmcp',
        note: {
          en: 'Tool model brought into the web page',
          ko: '도구 모델을 웹 페이지 안으로',
        },
      },
      {
        id: 'playwright-mcp',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Declared tools instead of simulated clicking',
          ko: '클릭 흉내 대신 선언된 도구',
        },
      },
    ],
    sources: [
      {
        title: 'WebMCP early preview',
        url: 'https://developer.chrome.com/blog/webmcp-epp',
      },
      {
        title: 'WebMCP repository',
        url: 'https://github.com/webmachinelearning/webmcp',
      },
    ],
    posts: ['2026-09-05-webmcp-explained'],
  },
  {
    id: 'llm-wiki',
    name: 'LLM Wiki',
    date: '2026-04-04',
    lane: 'context',
    by: 'Andrej Karpathy',
    weight: 2,
    what: {
      en: 'A pattern where an agent maintains interlinked markdown notes compiled from your sources.',
      ko: '에이전트가 자료를 정리해 서로 연결된 마크다운 노트로 관리하는 방식입니다.',
    },
    why: {
      en: 'It popularized compiling knowledge once into files the agent reads, instead of re-retrieving raw chunks for every question.',
      ko: '질문마다 원문 조각을 다시 찾는 대신, 지식을 한 번 정리해 파일로 쌓아 두는 방식을 널리 알렸습니다.',
    },
    from: [
      {
        id: 'rag',
        relation: 'response',
        evidence: 'documented',
        source: 'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
        note: {
          en: 'Accumulates synthesis instead of retrieving from scratch',
          ko: '매번 찾는 대신 정리한 결과를 축적',
        },
      },
      {
        id: 'agents-md',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
        note: {
          en: 'A CLAUDE.md or AGENTS.md file defines the wiki',
          ko: '지침 파일로 위키 규칙을 정의',
        },
      },
    ],
    sources: [
      {
        title: 'llm-wiki gist',
        url: 'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
      },
    ],
    posts: ['2026-06-05-markdown-source-of-truth'],
  },
  {
    id: 'claude-mythos',
    name: 'Claude Mythos Preview',
    date: '2026-04-07',
    lane: 'models',
    by: 'Anthropic',
    weight: 3,
    what: {
      en: 'A frontier model kept out of general release because it can find and exploit software vulnerabilities; Project Glasswing partners and some other organizations got access.',
      ko: '소프트웨어 취약점을 찾고 악용하는 능력 때문에 일반에 공개하지 않은 최상위 모델입니다. Project Glasswing의 파트너와 일부 기관에만 제공했습니다.',
    },
    why: {
      en: 'Cyber capability started to gate releases. Fable 5, a public model of the same class, was suspended three days after its June 2026 launch under a US export control directive and returned on July 1.',
      ko: '사이버 보안 능력에 따라 모델의 공개 범위가 정해지기 시작했습니다. 같은 등급의 공개용 모델 Fable 5는 2026년 6월 출시 사흘 만에 미국 수출 통제 명령으로 중단됐다가 7월 1일 재개되었습니다.',
    },
    from: [],
    sources: [
      {
        title: 'Project Glasswing',
        url: 'https://www.anthropic.com/glasswing',
      },
      {
        title: 'Statement on the directive to suspend Fable 5 access',
        url: 'https://www.anthropic.com/news/fable-mythos-access',
      },
      {
        title: 'Redeploying Fable 5',
        url: 'https://www.anthropic.com/news/redeploying-fable-5',
      },
    ],
    posts: [],
  },
  {
    id: 'deepseek-v4',
    name: 'DeepSeek-V4',
    date: '2026-04-24',
    lane: 'models',
    by: 'DeepSeek',
    weight: 2,
    what: {
      en: 'Open mixture-of-experts models (Pro and Flash) with 1M-token context and compressed attention.',
      ko: '100만 토큰 컨텍스트와 압축 어텐션을 쓰는 공개 MoE 모델(Pro, Flash)입니다.',
    },
    why: {
      en: 'It cut the inference cost of very long contexts sharply compared with DeepSeek-V3.2, in open weights.',
      ko: '아주 긴 컨텍스트의 추론 비용을 DeepSeek-V3.2보다 크게 낮췄고, 가중치도 공개했습니다.',
    },
    from: [
      {
        id: 'deepseek-v3',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2606.19348',
        note: {
          en: 'DeepSeekMoE framework and multi-token prediction',
          ko: 'DeepSeekMoE와 다중 토큰 예측',
        },
      },
      {
        id: 'on-policy-distillation',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2606.19348',
        note: {
          en: 'merges domain experts into one model',
          ko: '분야별 모델을 하나로 통합',
        },
      },
      {
        id: 'grpo',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2606.19348',
        note: {
          en: 'GRPO used in RL post-training',
          ko: '사후 학습의 강화학습 단계에 사용',
        },
      },
    ],
    sources: [
      {
        title: 'DeepSeek-V4 technical report',
        url: 'https://arxiv.org/abs/2606.19348',
      },
      {
        title: 'DeepSeek change log',
        url: 'https://api-docs.deepseek.com/updates',
      },
    ],
    posts: [],
  },
  {
    id: 'gemini-omni',
    name: 'Gemini Omni',
    date: '2026-05',
    lane: 'media',
    by: 'Google',
    weight: 2,
    what: {
      en: 'A model that takes text, images, audio and video and generates video, editable through chat.',
      ko: '텍스트, 이미지, 음성, 영상을 받아 영상을 만들고 대화로 고치는 모델입니다.',
    },
    why: {
      en: 'Google merged its separate media-model lines toward one multimodal generator, and Genie 4 uses it for grounding.',
      ko: '구글이 따로 두던 미디어 모델들을 하나의 멀티모달 생성기로 모으기 시작했고, Genie 4도 이 모델을 활용합니다.',
    },
    from: [
      {
        id: 'veo-3',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Video with audio, now multimodal input',
          ko: '소리 있는 영상에 멀티모달 입력을 더함',
        },
      },
      {
        id: 'nano-banana',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://deepmind.google/models/gemini-omni/',
        note: {
          en: 'Edit by conversation, extended to video',
          ko: '대화형 편집을 영상으로 확장',
        },
      },
    ],
    sources: [
      {
        title: 'I/O 2026 announcements',
        url: 'https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/',
      },
      {
        title: 'Genie 4',
        url: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/introducing-genie-4/',
      },
    ],
    posts: [],
  },
  {
    id: 'dspark',
    name: 'DSpark',
    date: '2026-07-06',
    lane: 'runtime',
    by: 'DeepSeek, Peking University',
    weight: 1,
    what: {
      en: 'Speculative decoding that drafts tokens semi-parallel and verifies as many as load and confidence justify.',
      ko: '토큰을 반병렬(semi-parallel)로 제안하고, 서버 부하와 확신도에 맞춰 검증할 개수를 정하는 추측 디코딩입니다.',
    },
    why: {
      en: 'DeepSeek reports 57-85% faster per-user generation in live V4 serving and released the code and checkpoints.',
      ko: 'DeepSeek는 실제 V4 서비스에서 사용자당 생성 속도가 57~85% 빨라졌다고 밝히고 코드와 체크포인트를 공개했습니다.',
    },
    from: [
      {
        id: 'speculative-decoding',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2607.05147',
        note: {
          en: 'Draft-then-verify framework',
          ko: '제안하고 검증하는 구조',
        },
      },
      {
        id: 'deepseek-v4',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://arxiv.org/abs/2607.05147',
        note: {
          en: 'Deployed in live V4 serving',
          ko: 'V4 서비스에 적용',
        },
      },
    ],
    sources: [
      {
        title: 'DSpark paper',
        url: 'https://arxiv.org/abs/2607.05147',
      },
      {
        title: 'DeepSpec repository',
        url: 'https://github.com/deepseek-ai/DeepSpec',
      },
    ],
    posts: [],
  },
  {
    id: 'gpt-live',
    name: 'GPT-Live',
    date: '2026-07-08',
    lane: 'media',
    by: 'OpenAI',
    weight: 1,
    what: {
      en: 'Full-duplex voice models that listen and speak at the same time.',
      ko: '들으면서 동시에 말하는 전이중 음성 모델입니다.',
    },
    why: {
      en: "They replaced ChatGPT's Advanced Voice Mode, moving voice chat away from turn-taking.",
      ko: 'ChatGPT의 고급 음성 모드를 대체했고, 음성 대화가 차례를 기다리는 방식에서 벗어났습니다.',
    },
    from: [
      {
        id: 'realtime-voice',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Speech-to-speech, now full duplex',
          ko: '음성 대화를 전이중으로 확장',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing GPT-Live (OpenAI)',
        url: 'https://openai.com/index/introducing-gpt-live/',
      },
    ],
    posts: [],
  },
  {
    id: 'mcp-stateless',
    name: 'Stateless MCP',
    date: '2026-07-28',
    lane: 'protocols',
    by: 'MCP project',
    weight: 2,
    what: {
      en: 'A major MCP revision that removes sessions and the handshake and formalizes extensions.',
      ko: '세션과 초기 핸드셰이크를 없애고 확장 체계를 공식화한 MCP의 큰 개정판입니다.',
    },
    why: {
      en: 'Any server instance can handle any request, so remote servers scale like ordinary web services.',
      ko: '어느 서버가 요청을 받아도 처리할 수 있어, 원격 서버를 일반 웹 서비스처럼 확장할 수 있습니다.',
    },
    from: [
      {
        id: 'mcp',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/',
        note: {
          en: 'Same protocol, stateless core',
          ko: '같은 프로토콜의 무상태 코어',
        },
      },
      {
        id: 'mcp-apps',
        relation: 'lineage',
        evidence: 'documented',
        source: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/',
        note: {
          en: 'Extensions framework formally includes MCP Apps',
          ko: '확장 체계에 정식 포함',
        },
      },
    ],
    sources: [
      {
        title: 'The 2026-07-28 specification',
        url: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/',
      },
    ],
    posts: [],
  },
  {
    id: 'deepseek-harness',
    name: 'DeepSeek Harness',
    date: '2026-08-13',
    lane: 'agents',
    by: 'DeepSeek',
    weight: 1,
    what: {
      en: 'An open-source agent harness in developer preview where most components are replaceable plugins.',
      ko: '구성 요소 대부분을 플러그인으로 바꿀 수 있는 오픈소스 에이전트 하네스로, 개발자 미리보기 단계입니다.',
    },
    why: {
      en: 'A model lab published its harness openly, treating the harness as a product in its own right.',
      ko: '모델 연구소가 하네스를 하나의 제품으로 보고 공개했습니다.',
    },
    from: [
      {
        id: 'harness-engineering',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Harness as a thing to design and swap',
          ko: '하네스를 설계하고 교체하는 대상으로 봄',
        },
      },
      {
        id: 'claude-code',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Open alternative to vendor coding agents',
          ko: '특정 업체 코딩 에이전트의 공개 대안',
        },
      },
    ],
    sources: [
      {
        title: 'DeepSeek Harness repository',
        url: 'https://github.com/deepseek-ai/deepseek-harness',
      },
    ],
    posts: ['2026-09-05-deepseek-harness-architecture', '2026-09-09-deepseek-harness-hands-on'],
  },
  {
    id: 'gpt-6-astra',
    name: 'GPT-6 Astra',
    date: '2026-09-03',
    lane: 'models',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: "OpenAI's GPT-6 generation flagship, presented as state of the art in computer use, software engineering and science.",
      ko: 'OpenAI의 GPT-6 세대 대표 모델로, 컴퓨터 사용, 코딩, 과학 등에서 최고 성능을 내세웁니다.',
    },
    why: {
      en: 'OpenAI said it meets the Critical threshold for cybersecurity and made it refuse advanced tasks such as writing proof-of-concept exploits.',
      ko: 'OpenAI는 이 모델이 사이버 보안 위험의 Critical 기준에 해당한다고 밝혔고, 개념 증명(PoC) 공격 코드 작성 같은 고급 작업은 거부하게 했습니다.',
    },
    from: [
      {
        id: 'gpt-5',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'next flagship generation',
          ko: '다음 세대 대표 모델',
        },
      },
      {
        id: 'computer-use',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Computer use as a core ability',
          ko: '컴퓨터 사용을 핵심 능력으로',
        },
      },
    ],
    sources: [
      {
        title: 'GPT-6 Astra',
        url: 'https://openai.com/index/gpt-6-astra/',
      },
      {
        title: 'OpenAI API changelog',
        url: 'https://developers.openai.com/api/docs/changelog',
      },
    ],
    posts: [],
  },
  {
    id: 'openai-dots',
    name: 'OpenAI dots',
    date: '2026-09-29',
    lane: 'agents',
    by: 'OpenAI',
    weight: 2,
    what: {
      en: 'Always-on agents in ChatGPT, each with its own cloud computer and browser.',
      ko: '각자 클라우드 컴퓨터와 브라우저를 가진 ChatGPT의 상시 가동 에이전트입니다.',
    },
    why: {
      en: 'The always-on personal agent went from self-hosted hobby setups to a mainstream hosted product.',
      ko: '직접 설치해 쓰던 상시 개인 비서를 누구나 쓰는 호스팅 제품으로 옮겼습니다.',
    },
    from: [
      {
        id: 'openclaw',
        relation: 'response',
        evidence: 'inferred',
        note: {
          en: 'Always-on agent with its own computer',
          ko: '자기 컴퓨터를 가진 상시 에이전트',
        },
      },
      {
        id: 'computer-use',
        relation: 'lineage',
        evidence: 'inferred',
        note: {
          en: 'Agent operates its own cloud computer',
          ko: '클라우드 컴퓨터를 직접 조작',
        },
      },
    ],
    sources: [
      {
        title: 'Introducing dots',
        url: 'https://openai.com/index/introducing-dots/',
      },
    ],
    posts: [],
  },
]

export const aiMapStories: AiMapStory[] = [
  {
    title: {
      ko: '챗봇은 어떻게 코드를 고치게 되었나',
      en: 'How a chatbot learned to fix code',
    },
    sub: {
      ko: 'ChatGPT에서 하네스 엔지니어링까지, 7단계',
      en: 'From ChatGPT to harness engineering, in 7 steps',
    },
    steps: [
      {
        id: 'chatgpt',
        say: {
          ko: '시작은 대화창이었습니다. 이때 모델은 글로 답하는 일만 했습니다.',
          en: 'It started as a chat box. All the model did was answer in text.',
        },
      },
      {
        id: 'function-calling',
        say: {
          ko: '모델이 함수 이름과 인자를 돌려주면서 프로그램을 움직일 수 있게 됩니다.',
          en: 'Returning function names and arguments let the model drive programs.',
        },
      },
      {
        id: 'claude-3-5-sonnet',
        say: {
          ko: '코딩 실력이 좋아지면서 여러 단계의 작업을 맡겨 보기 시작합니다.',
          en: 'As coding ability improved, people began handing over multi-step work.',
        },
      },
      {
        id: 'mcp',
        say: {
          ko: '도구를 연결하는 방법에 공통 규격이 생깁니다.',
          en: 'Connecting tools got a common standard.',
        },
      },
      {
        id: 'claude-code',
        say: {
          ko: '터미널에서 읽고, 고치고, 테스트하는 에이전트가 나옵니다.',
          en: 'An agent that reads, edits and tests from the terminal arrives.',
        },
      },
      {
        id: 'agent-skills',
        say: {
          ko: '일하는 방법을 꾸러미로 만들어 필요할 때만 읽게 합니다.',
          en: 'Ways of working become packages, loaded only when needed.',
        },
      },
      {
        id: 'harness-engineering',
        say: {
          ko: '이제 사람은 에이전트가 일하는 환경을 설계합니다.',
          en: 'People now design the environment the agent works in.',
        },
      },
    ],
  },
  {
    title: {
      ko: '모델은 어떻게 생각하는 법을 배웠나',
      en: 'How models learned to think',
    },
    sub: {
      ko: '프롬프트 요령이 학습 방법이 되기까지, 5단계',
      en: 'A prompting trick becomes a training method, in 5 steps',
    },
    steps: [
      {
        id: 'chain-of-thought',
        say: {
          ko: '풀이 과정을 쓰게 하니 답이 좋아졌습니다. 아직은 프롬프트 요령이었습니다.',
          en: 'Writing out the steps improved answers. It was still a prompting trick.',
        },
      },
      {
        id: 'o1',
        say: {
          ko: '그 과정을 강화학습으로 훈련합니다. 오래 생각할수록 성능이 올라갑니다.',
          en: 'Those steps were trained with reinforcement learning. Thinking longer improved results.',
        },
      },
      {
        id: 'deepseek-r1',
        say: {
          ko: '추론 모델을 만드는 방법이 공개되고, 작은 모델로도 증류됩니다.',
          en: 'The recipe went public and was distilled into small models.',
        },
      },
      {
        id: 'claude-3-7-sonnet',
        say: {
          ko: '추론이 별도 모델에서 조절 가능한 설정으로 바뀝니다.',
          en: 'Reasoning became a setting rather than a separate model.',
        },
      },
      {
        id: 'adaptive-thinking',
        say: {
          ko: '얼마나 생각할지도 모델이 정합니다.',
          en: 'The model decides how much to think.',
        },
      },
    ],
  },
  {
    title: {
      ko: '검색에서 컨텍스트 설계로',
      en: 'From search to context design',
    },
    sub: {
      ko: '모델에게 무엇을 보여 줄지에 대한 6단계',
      en: 'Six answers to what the model should see',
    },
    steps: [
      {
        id: 'rag',
        say: {
          ko: '모델이 모르는 것은 찾아서 넣어 줍니다.',
          en: 'What the model does not know gets looked up and added.',
        },
      },
      {
        id: 'vector-db',
        say: {
          ko: '찾는 일은 임베딩과 벡터 검색이 맡습니다.',
          en: 'Embeddings and vector search do the looking up.',
        },
      },
      {
        id: 'long-context-100k',
        say: {
          ko: '입력 한도가 늘어나면서 문서를 통째로 넣는 방법도 생깁니다.',
          en: 'With a bigger window, putting the whole document in becomes an option.',
        },
      },
      {
        id: 'agentic-search',
        say: {
          ko: '코드에서는 색인을 만들어 두는 대신 에이전트가 직접 찾기도 합니다.',
          en: 'For code, some agents search for themselves instead of using an index.',
        },
      },
      {
        id: 'context-engineering',
        say: {
          ko: '무엇을 넣고 뺄지 정하는 일 자체에 이름이 생깁니다.',
          en: 'Deciding what goes in and what stays out gets its own name.',
        },
      },
      {
        id: 'llm-wiki',
        say: {
          ko: '매번 찾지 않고, 정리한 지식을 파일로 쌓습니다.',
          en: 'Instead of searching every time, knowledge is compiled into files.',
        },
      },
    ],
  },
]
