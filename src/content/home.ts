/**
 * All homepage copy and links live here, typed, so content edits never touch
 * markup. In a full Webflow → Astro migration this file becomes an Astro
 * content collection (or a headless CMS query) with the same shape.
 */
import type { ImageMetadata } from 'astro';

import tabRealm from '../assets/images/tab-realm.png';
import tabCortex from '../assets/images/tab-cortex.png';
import tabRobotics from '../assets/images/tab-robotics.png';
import cardRealmBg from '../assets/images/card-realm-bg.avif';
import cardCortexBg from '../assets/images/card-cortex-bg.avif';
import cardRoboticsBg from '../assets/images/card-robotics-bg.avif';
import cardRealmBlur from '../assets/images/card-realm-bg-blur.avif';
import cardCortexBlur from '../assets/images/card-cortex-bg-blur.avif';
import cardRoboticsBlur from '../assets/images/card-robotics-bg-blur.avif';
import robotCamera from '../assets/images/robot-camera.avif';

export interface Link {
  label: string;
  href: string;
}

export type ProductId = 'realm' | 'cortex' | 'robotics';

export interface Product {
  id: ProductId;
  name: string;
  title: string[];
  summary: string;
  cta: Link;
  /** What lands in this product, shown under its name on the flow diagram's lane pill. */
  flowHint: string;
  /** Small 3D icon for the tab bar and the card's eyebrow pill. */
  tabIcon: ImageMetadata;
  background: ImageMetadata;
  /** The same background, pre-blurred at build time: the progressive blur behind the copy. */
  backgroundBlur: ImageMetadata;
  /** Screen-reader summary of the live product dashboard beside the copy. */
  visualAlt: string;
}

export interface BenchmarkRow {
  model: string;
  vendor: 'claude' | 'gemini' | 'openai';
  score: number;
  /** Marks preview / unreleased models in the source data. */
  preview?: boolean;
}

export interface Benchmark {
  index: string;
  name: string;
  description: string;
  metric: string;
  rows: BenchmarkRow[];
  href: string;
}

export interface FooterGroup {
  heading: string;
  links: Link[];
}

const M1 = 'https://www.micro1.ai';

/** Shared calls to action, so every "Talk to our team" goes to one place. */
export const cta = {
  talk: { label: 'Talk to our team', href: '#contact' } satisfies Link,
  expert: { label: 'Join as an expert', href: `${M1}/experts` } satisfies Link,
};

export const site = {
  name: 'micro1',
  skipLink: 'Skip to content',
  url: M1,
  title: 'micro1 | The data lab for frontier intelligence',
  description:
    'Building the infrastructure for frontier AI through expert human data, real-world training environments, and evaluations.',
};

/** The 404 page. */
export const notFound = {
  title: 'Page not found | micro1',
  eyebrow: '404',
  heading: 'This page doesn’t exist.',
  body: 'The link may be old or mistyped. Everything about micro1 starts on the homepage.',
  home: { label: 'Back to the homepage', href: '/' } satisfies Link,
};

export const nav = {
  links: [
    { label: 'Realm', href: '#product-realm' },
    { label: 'Cortex', href: '#product-cortex' },
    { label: 'Robotics', href: '#product-robotics' },
    { label: 'Research', href: '#research' },
    { label: 'Experts', href: `${M1}/experts` },
  ] satisfies Link[],
};

export const hero = {
  title: 'The data lab for',
  titleAccent: 'frontier intelligence',
  subtitle:
    'Building the infrastructure for frontier AI through expert human data, real-world training environments, and evaluations.',
  /** Mono "logs" either side of the headline; they type in on load. */
  logLeft: [
    '// data engine · always on',
    '→ experts  ⟶ vetted',
    '→ tasks    ⟶ scored',
    '→ rubrics  ⟶ signed off',
  ],
  logRight: ['// micro1 at work', '← rl environment live', '← eval batch 0412', '← reward 26.8%'],
  /** Label for the three product pills that sit on the voxel range's peaks. */
  peaksLabel: 'micro1 products',
};

export const flow = {
  title: 'flow',
  subtitle:
    'Our specialized models work alongside human experts to generate, evaluate, and refine training data at scale.',
  stages: [
    { name: 'Draft', role: 'flow-gen' },
    { name: 'Decide', role: 'expert' },
    { name: 'Check', role: 'flow-qc' },
    { name: 'Sign off', role: 'reviewer' },
  ],
  footnote: 'Every datapoint passes four gates before it ships. Findings loop back to the expert.',
  link: { label: 'See how the data engine works', href: '#products' } satisfies Link,
};

export const logos = {
  /** One line on wider screens; on phones each part takes its own line, so the label's box hugs the text. */
  label: ['Trusted by frontier AI labs', 'and enterprise teams'],
  items: [
    { name: 'Microsoft', src: '/svg/logo-microsoft.svg', width: 122, height: 26 },
    { name: 'Amazon', src: '/svg/logo-amazon.svg', width: 101, height: 34 },
    { name: '1X', src: '/svg/logo-1x.svg', width: 42, height: 26 },
    { name: 'Anthropic', src: '/svg/logo-anthropic.svg', width: 130, height: 15 },
    { name: 'Box', src: '/svg/logo-box.svg', width: 62, height: 33 },
  ],
};

export const productsIntro = {
  eyebrow: 'Products',
  title: ['One data engine.', 'Three ways to train on it.'],
  subtitle:
    'From the environments agents learn in, to the human data that grades them, to the physical world they act in.',
};

export const products: Product[] = [
  {
    id: 'realm',
    name: 'Realm',
    title: ['RL environments that', 'mirror real work.'],
    summary:
      'Production-grade environments, tasks and verifiers built with domain experts, so agents learn on the work they will actually do.',
    cta: { label: 'Explore Realm', href: `${M1}/realm` },
    flowHint: 'RL environments',
    tabIcon: tabRealm,
    background: cardRealmBg,
    backgroundBlur: cardRealmBlur,
    visualAlt:
      'Realm run details: reward 26.8%, 9 minute 28 second run, 38 calls, with rubric criteria graded pass and fail.',
  },
  {
    id: 'cortex',
    name: 'Cortex',
    title: ['The pipeline for', 'expert human data.'],
    summary:
      'Generate, evaluate and sign off training data at scale. Specialised models draft; vetted experts decide.',
    cta: { label: 'Explore Cortex', href: `${M1}/cortex` },
    flowHint: 'Expert human data',
    tabIcon: tabCortex,
    background: cardCortexBg,
    backgroundBlur: cardCortexBlur,
    visualAlt:
      'Cortex pipeline dashboard: 220 tasks, 80% signed off, 2.3 day average time to sign-off, 10% rework rate.',
  },
  {
    id: 'robotics',
    name: 'Robotics',
    title: ['Physical-world data,', 'labelled in 2D and 3D.'],
    summary: 'One console for camera, LiDAR and cuboids, reviewed by people who know the task.',
    cta: { label: 'Explore Robotics', href: `${M1}/robotics` },
    flowHint: 'Physical-world data',
    tabIcon: tabRobotics,
    background: cardRoboticsBg,
    backgroundBlur: cardRoboticsBlur,
    visualAlt:
      'Robotics clip review console: robot arm camera view beside a 3D LiDAR scene with labelled cuboids.',
  },
];

/**
 * Copy and sample data for the three live product dashboards. The numbers are
 * illustrative and mirror the Figma frames; in production they would come from
 * a CMS entry per product.
 */
export const dashboards = {
  realm: {
    crumb: 'Realm · Environments · Run cc4522f6',
    title: 'Run details',
    running: 'Running',
    done: 'Succeeded',
    replay: 'Replay run',
    meta: [
      { label: 'Reward', value: '26.8%' },
      { label: 'Agent', value: 'opencode' },
      { label: 'Model', value: 'google/gemini-3.1-pro-preview' },
      { label: 'Modal', value: 'GPT-Astra' },
      { label: 'Environment', value: 'Realm Work Docs' },
      { label: 'Task version', value: '6' },
    ],
    result: 'Result',
    grading: 'Weighted grading',
    stats: {
      reward: 'Reward',
      duration: 'Duration',
      calls: 'Total calls',
      status: 'Status',
      composition: 'Reward composition',
    },
    reward: 0.268,
    durationSeconds: 568,
    calls: 38,
    composition: [
      { label: 'Values', value: 0.015 },
      { label: 'Response', value: 0.253 },
    ],
    file: {
      type: 'XLSX',
      name: 'mining v5.0-template_Completed.xlsx',
      detail: 'Input: Mining v5.0-template.xlsx · values 466/16948 pass, 16482 fail',
      input: '↓ Input',
      output: '↓ Completed',
    },
    criteria: [
      {
        name: 'Values',
        score: '0.028',
        weight: '×0.5',
        contributes: '0.015',
        pass: 466,
        fail: 16482,
        rows: [
          {
            criterion: 'Year-one revenue in C14 matches the reference workbook within 0.5%.',
            pass: true,
            weight: 1,
            reasoning: 'C14 holds 41.2M against 41.3M expected, inside the tolerance.',
          },
          {
            criterion: 'Discount factors in row 22 apply the 10% rate to years one through ten.',
            pass: false,
            weight: 1,
            reasoning: 'Row 22 hard-codes 0.9 for every year instead of 1/(1+10%)^t.',
          },
          {
            criterion: 'The terminal cash flow in K30 includes the salvage value.',
            pass: false,
            weight: 1,
            reasoning: 'K30 leaves out the 2.4M salvage value, so every cell downstream drifts.',
          },
        ],
      },
      {
        name: 'Response',
        score: '0.569',
        weight: '×0.4',
        contributes: '0.253',
        pass: 10,
        fail: 9,
        rows: [
          {
            criterion:
              'Calculates project NPV by discounting each annual cash flow from year one through year ten at 10%.',
            pass: true,
            weight: 4,
            reasoning:
              'States that NPV discounts the Year 1–10 cash flows at a 10.0% rate, matching the required 1/(1+10%)^t.',
          },
          {
            criterion:
              'Treats the year-zero equity outflow as undiscounted under the year-end discounting convention.',
            pass: false,
            weight: 3,
            reasoning:
              'Says Year 0 is undiscounted but never explains it with the end-of-year convention.',
          },
          {
            criterion:
              'Reports the internal rate of return alongside NPV with the same cash-flow\u00a0series.',
            pass: true,
            weight: 2,
            reasoning: 'IRR is computed from the same ten-year series and reported next to NPV.',
          },
        ],
      },
    ],
    labels: {
      score: 'score',
      contributes: 'contributes',
      pass: 'pass',
      fail: 'fail',
      criterion: 'Criterion',
      verdict: 'Verdict',
      weight: 'Weight',
      reasoning: 'Reasoning',
    },
  },
  cortex: {
    crumb: 'Cortex · Pipelines',
    title: 'Pipeline moon',
    ranges: ['Last 7 days', 'Last 30 days', 'Last 90 days'],
    kpis: [
      {
        label: 'Total tasks',
        value: 220,
        decimals: 0,
        suffix: '',
        delta: '▲ +24 vs prev 30d',
        good: true,
      },
      {
        label: 'Signed-off rate',
        value: 80,
        decimals: 1,
        suffix: '%',
        delta: '▲ +5% vs prev 30d',
        good: true,
      },
      {
        label: 'Avg time to sign-off',
        value: 2.3,
        decimals: 1,
        suffix: 'd',
        delta: '▲ +4h vs prev 30d',
        good: false,
      },
      {
        label: 'Rework rate',
        value: 10,
        decimals: 0,
        suffix: '%',
        delta: '▼ −1% vs prev 30d',
        good: true,
      },
    ],
    section: 'Model / agent performance',
    hint: 'Hover points · toggle forms',
    agreement: 'Score agreement',
    agreementNote: 'Programmatic vs LLM judge',
    forms: ['1040 form', '8863 form', '8962 form', '5329 form', 'W2 form'],
    axisX: 'Programmatic score →',
    axisY: '↑ LLM judge',
    within: 'Within ±0.15 of diagonal',
    points: 'Points',
    complexity: 'Task complexity',
    complexityNote: 'Messages per run',
    buckets: [
      { label: '≤ 20', count: 2, share: 1 },
      { label: '21–40', count: 66, share: 37 },
      { label: '41–60', count: 94, share: 53 },
      { label: '61+', count: 17, share: 9 },
    ],
    complexityFoot:
      'Distribution of conversation length across completed runs in the selected window.',
    tooltip: { programmatic: 'Programmatic', judge: 'Judge' },
  },
  robotics: {
    crumb: 'Stage 2 · cross-modality review',
    title: 'Clip review console',
    tabs: ['Review', '2D label', '3D label'],
    play: 'Play',
    pause: 'Pause',
    flag: '⚑ Needs work',
    camera: { label: 'Camera', value: 'Front center' },
    fps: { label: 'FPS', value: '8' },
    prev: 'Prev',
    next: 'Next',
    frame: 'Frame',
    frames: 32,
    toggles: ['2D overlay', '3D cuboid', 'LiDAR projection', '2D cuboids'],
    cameraView: {
      title: '2D camera view',
      meta: 'front_center · frame',
      annotations: '1 annotation',
      zoom: '100%',
    },
    cameraAlt:
      'A white robot arm reaching for a small block on a table, seen from the front camera.',
    space: {
      title: '3D vector space',
      meta: 'front_center · frame',
      cleared: '3D cleared',
      reset: 'Reset view',
    },
    views: ['BEV', 'Front', 'Side', '3D'],
    grasp: { tag: 'Grasp · 00:04.2', label: 'Gripper closes on object' },
    target: 'Target',
    lidar: [
      'LiDAR loaded · 1 cuboid shown',
      '1,902 points inside visible cuboid highlighted',
      'Alignment: yaw=raw · z=center · cached',
    ],
    legend: ['LiDAR points', 'Inside cuboid', 'Cuboid · track ID'],
    pairing: {
      title: 'Track pairing · shared 2D + 3D',
      item: 'NEW_3D_BOX_001 | Obstacles, Object ×2',
    },
    only2d: { title: '2D only', item: 'No 2D-only IDs' },
    only3d: { title: '3D only', item: 'No 3D-only IDs' },
  },
};

export { robotCamera };

export const research = {
  eyebrow: 'Research',
  title: ['Benchmarks the labs', 'actually use.'],
  subtitle:
    'Our research lab aspires to solve humanity’s greatest coordination challenge: deciding where each person should spend their time',
  filters: [
    { label: 'Benchmarks', href: `${M1}/benchmarks` },
    { label: 'Papers', href: `${M1}/research` },
    { label: 'OTS', href: `${M1}/off-the-shelf` },
  ] satisfies Link[],
  viewAll: { label: 'View all', href: `${M1}/benchmarks` } satisfies Link,
  cta: { label: 'View all research', href: `${M1}/research` } satisfies Link,
  rowLink: 'View full benchmark',
  /** Alt text for the model-vendor logos in each row. */
  vendors: { claude: 'Anthropic', gemini: 'Google', openai: 'OpenAI' } satisfies Record<
    BenchmarkRow['vendor'],
    string
  >,
  previewLabel: 'Preview',
  benchmarks: [
    {
      index: '01',
      name: 'Dual-Arm Sim',
      description:
        'The standard for evaluating frontier models on careful physical work in sensitive environments.',
      metric: 'Progress score',
      rows: [
        { model: 'Claude Fable 5.2', vendor: 'claude', score: 59.8 },
        { model: 'Gemini 4 Argon', vendor: 'gemini', score: 49.5, preview: true },
        { model: 'GPT-6 Astra', vendor: 'openai', score: 49.5, preview: true },
      ],
      href: `${M1}/benchmarks/dual-arm-sim`,
    },
    {
      index: '02',
      name: 'MissionReport',
      description: 'The standard for evaluating frontier models on government status reporting.',
      metric: 'Mean score',
      rows: [
        { model: 'Gemini 4 Argon', vendor: 'gemini', score: 64.1 },
        { model: 'Claude Sonnet 5.5', vendor: 'claude', score: 63.8 },
        { model: 'Claude Fable 5.2', vendor: 'claude', score: 63.8 },
      ],
      href: `${M1}/benchmarks/mission-report`,
    },
    {
      index: '03',
      name: 'RealmPathology Benchmark',
      description:
        'A pathology report is a diagnosis written in a language most people can’t read.',
      metric: 'Mean score',
      rows: [
        { model: 'Claude Fable 5.1', vendor: 'claude', score: 78.0 },
        { model: 'Claude Sonnet 5.5', vendor: 'claude', score: 77.3 },
        { model: 'Claude Opus 5.5', vendor: 'claude', score: 77.0 },
      ],
      href: `${M1}/benchmarks`,
    },
  ] as Benchmark[],
};

export const footer = {
  eyebrow: 'micro1 · the data lab',
  title: 'The future is human.',
  subtitle: 'Expert humans and specialised models, building the data that trains what comes next.',
  address: ['3000 El Camino Real', 'Palo Alto, CA 94306'],
  columns: [
    [
      {
        heading: 'Intelligence',
        links: [
          { label: 'Realm', href: `${M1}/realm` },
          { label: 'Cortex', href: `${M1}/cortex` },
          { label: 'Robotics', href: `${M1}/robotics` },
        ],
      },
      {
        heading: 'Company data partnerships',
        links: [
          { label: 'Monetize your data', href: `${M1}/data-partnerships` },
          { label: 'Referral program', href: `${M1}/referral-program` },
          { label: 'Creators program', href: `${M1}/creators` },
        ],
      },
    ],
    [
      {
        heading: 'Find work',
        links: [
          { label: 'Join as an expert', href: `${M1}/experts` },
          { label: 'Opportunities', href: `${M1}/experts/opportunities` },
          { label: 'Refer & earn', href: `${M1}/referral-program` },
          { label: 'Interview Prep', href: `${M1}/interview-prep` },
          { label: 'Guide', href: 'https://library.micro1.ai/getting-started/introduction' },
        ],
      },
      {
        heading: 'Partnerships',
        links: [{ label: 'Government', href: `${M1}/government` }],
      },
    ],
    [
      {
        heading: 'Company',
        links: [
          { label: 'Research', href: `${M1}/research` },
          { label: 'Careers', href: `${M1}/careers` },
          { label: 'Community', href: `${M1}/community` },
          { label: 'Blog', href: `${M1}/blog` },
          { label: 'Newsroom', href: `${M1}/newsroom` },
        ],
      },
      {
        heading: 'Contact',
        links: [
          { label: 'support@micro1.ai', href: 'mailto:support@micro1.ai' },
          { label: 'press@micro1.ai', href: 'mailto:press@micro1.ai' },
        ],
      },
    ],
  ] satisfies FooterGroup[][],
  legal: [
    { label: 'Sitemap', href: `${M1}/sitemap` },
    { label: 'Terms & policy', href: `${M1}/legal` },
  ] satisfies Link[],
  social: [
    { label: 'X', href: 'https://twitter.com/micro1_ai' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/micro1/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@micro1_ai' },
    { label: 'Instagram', href: 'https://www.instagram.com/micro1.ai/' },
    { label: 'Reddit', href: 'https://www.reddit.com/r/micro1_ai/' },
  ] satisfies Link[],
  copyright: '© 2026 micro1 Inc.',
  backToTop: 'Back to top',
};

/** The "Talk to our team" form. Submissions go to Netlify Forms. */
export const contact = {
  formName: 'talk-to-our-team',
  title: 'Talk to our team',
  subtitle: 'Tell us what you’re training. A data lead will reply within one business day.',
  fields: {
    name: 'Full name',
    email: 'Work email',
    company: 'Company',
    interest: 'What do you need?',
    message: 'Anything else? (optional)',
  },
  interests: [
    'RL environments (Realm)',
    'Expert human data (Cortex)',
    'Robotics data',
    'Evaluations & benchmarks',
    'Something else',
  ],
  submit: 'Send request',
  success: 'Thanks. We’ll be in touch within one business day.',
  error: 'Something went wrong. Email us at support@micro1.ai instead.',
  close: 'Close',
  honeypot: 'Leave this field empty',
};
