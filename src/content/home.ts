/**
 * All homepage copy and links live here, typed, so content edits never touch
 * markup. In a full Webflow → Astro migration this file becomes an Astro
 * content collection (or a headless CMS query) with the same shape.
 */
import type { ImageMetadata } from 'astro';

import iconRealm from '../assets/images/icon-realm.png';
import iconCortex from '../assets/images/icon-cortex.png';
import iconRobotics from '../assets/images/icon-robotics.png';
import cardRealmBg from '../assets/images/card-realm-bg.png';
import cardCortexBg from '../assets/images/card-cortex-bg.png';
import cardRoboticsBg from '../assets/images/card-robotics-bg.png';
import dashRealm from '../assets/images/dash-realm.png';
import dashCortex from '../assets/images/dash-cortex.png';
import dashRobotics from '../assets/images/dash-robotics.png';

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
  icon: ImageMetadata;
  /** Pixel icon used in the tab bar (SVG in /public/svg). Falls back to `icon`. */
  tabIcon?: string;
  background: ImageMetadata;
  visual: ImageMetadata;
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
  logLeft: ['// data engine · always on', '→ experts  ⟶ vetted', '→ tasks    ⟶ scored', '→ rubrics  ⟶ signed off'],
  logRight: ['// micro1 at work', '← rl environment live', '← eval batch 0412', '← reward 26.8%'],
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
  label: 'Trusted by frontier AI labs and enterprise teams',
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
    icon: iconRealm,
    background: cardRealmBg,
    visual: dashRealm,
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
    icon: iconCortex,
    tabIcon: '/svg/tab-cortex.svg',
    background: cardCortexBg,
    visual: dashCortex,
    visualAlt:
      'Cortex pipeline dashboard: 220 tasks, 80% signed off, 2.3 day average time to sign-off, 10% rework rate.',
  },
  {
    id: 'robotics',
    name: 'Robotics',
    title: ['Physical-world data,', 'labelled in 2D and 3D.'],
    summary: 'One console for camera, LiDAR and cuboids, reviewed by people who know the task.',
    cta: { label: 'Explore Robotics', href: `${M1}/robotics` },
    icon: iconRobotics,
    tabIcon: '/svg/tab-robotics.svg',
    background: cardRoboticsBg,
    visual: dashRobotics,
    visualAlt: 'Robotics clip review console: robot arm camera view beside a 3D LiDAR scene with labelled cuboids.',
  },
];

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
  vendors: { claude: 'Anthropic', gemini: 'Google', openai: 'OpenAI' } satisfies Record<BenchmarkRow['vendor'], string>,
  previewLabel: 'Preview',
  benchmarks: [
    {
      index: '01',
      name: 'Dual-Arm Sim',
      description: 'The standard for evaluating frontier models on careful physical work in sensitive environments.',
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
      description: 'A pathology report is a diagnosis written in a language most people can’t read.',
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
  interests: ['RL environments (Realm)', 'Expert human data (Cortex)', 'Robotics data', 'Evaluations & benchmarks', 'Something else'],
  submit: 'Send request',
  success: 'Thanks. We’ll be in touch within one business day.',
  error: 'Something went wrong. Email us at support@micro1.ai instead.',
  close: 'Close',
  honeypot: 'Leave this field empty',
};
