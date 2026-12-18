/**
 * All homepage copy lives here, typed, so content edits never touch markup.
 * In a full Webflow → Astro migration this file becomes an Astro content
 * collection (or a headless CMS query) with the same shape.
 */

export interface Link {
  label: string;
  href: string;
}

export interface HeroChip {
  /** Small mono label above the value. */
  eyebrow: string;
  value: string;
  /** Which anchor on the 3D mountain the chip pins to (0–2). */
  anchor: number;
}

export interface FlowStage {
  name: string;
  role: string;
}

export interface Product {
  id: 'realm' | 'cortex' | 'robotics';
  name: string;
  summary: string;
  cta: Link;
  /** Path to the product UI visual in /public. */
  visual: string;
  visualAlt: string;
}

export interface BenchmarkRow {
  model: string;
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

export interface FooterColumn {
  heading: string;
  links: Link[];
}

export const site = {
  name: 'micro1',
  url: 'https://micro1.ai',
  title: 'micro1 | The data lab for frontier intelligence',
  description:
    'Building the infrastructure for frontier AI through expert human data, real-world training environments, and evaluations.',
};

export const nav = {
  links: [
    { label: 'Intelligence', href: '#products' },
    { label: 'Research', href: '#research' },
    { label: 'Benchmarks', href: '#research' },
    { label: 'Off the shelf', href: '#products' },
    { label: 'Expert opportunities', href: '#experts' },
  ] satisfies Link[],
  cta: { label: 'Get in touch', href: 'mailto:sales@micro1.ai' } satisfies Link,
};

export const hero = {
  title: ['The data lab for', 'frontier intelligence'],
  subtitle:
    'Building the infrastructure for frontier AI through expert human data, real-world training environments, and evaluations.',
  primaryCta: { label: 'Talk to our team', href: 'mailto:sales@micro1.ai' } satisfies Link,
  secondaryCta: { label: 'Join as an expert', href: '#experts' } satisfies Link,
  chips: [
    { eyebrow: 'Verified expert', value: 'Physician, MD', anchor: 0 },
    { eyebrow: 'Expert evaluation', value: 'Rubric 4 / 4 · Pass', anchor: 1 },
    { eyebrow: 'Realm run', value: 'Reward 26.8%', anchor: 2 },
  ] satisfies HeroChip[],
};

export const logos = {
  label: 'Trusted by teams building frontier models',
  items: ['Anthropic', 'Microsoft', 'Amazon', 'Box'],
};

export const flow = {
  title: 'flow.',
  subtitle:
    'Our specialized models work alongside human experts to generate, evaluate, and refine training data at scale.',
  stages: [
    { name: 'Draft', role: 'flow-gen' },
    { name: 'Decide', role: 'expert' },
    { name: 'Check', role: 'flow-qc' },
    { name: 'Sign off', role: 'reviewer' },
  ] satisfies FlowStage[],
  loopLabel: 'Findings go back to the expert',
};

export const products: Product[] = [
  {
    id: 'realm',
    name: 'Realm',
    summary:
      'RL environments that mirror real-world scenarios to generate world-class human data for agentic actions and elevate model reasoning.',
    cta: { label: 'Explore Realm', href: '#contact' },
    visual: '/products/realm.png',
    visualAlt: 'Realm run details: reward 26.8%, rubric criteria with pass and fail verdicts',
  },
  {
    id: 'cortex',
    name: 'Cortex',
    summary:
      'Expert-in-the-loop data pipelines with live quality metrics, so you see sign-off rates, agreement and turnaround as data is produced.',
    cta: { label: 'Explore Cortex', href: '#contact' },
    visual: '/products/cortex.png',
    visualAlt: 'Cortex pipeline dashboard: 220 tasks, 80% signed off, 2.3 day average time to sign-off',
  },
  {
    id: 'robotics',
    name: 'Robotics',
    summary:
      'Multimodal annotation for embodied AI: synced camera, LiDAR and 3D labels reviewed frame by frame by trained specialists.',
    cta: { label: 'Explore Robotics', href: '#contact' },
    visual: '/products/robotics.png',
    visualAlt: 'Robotics clip review console with 2D camera view and 3D vector space',
  },
];

export const research = {
  title: 'Research',
  subtitle:
    'Our research lab aspires to solve humanity’s greatest coordination challenge: deciding where each person should spend their time.',
  tabs: ['Benchmarks', 'Papers', 'OTS'],
  viewAll: { label: 'View all', href: '#research' } satisfies Link,
  benchmarks: [
    {
      index: '01',
      name: 'Dual-Arm Sim',
      description: 'The standard for evaluating frontier models on careful physical work in sensitive environments.',
      metric: 'Progress score',
      rows: [
        { model: 'Claude Fable 5.2', score: 59.8 },
        { model: 'Gemini 4 Argon', score: 49.5, preview: true },
        { model: 'GPT-6 Astra', score: 49.5, preview: true },
      ],
      href: '#research',
    },
    {
      index: '02',
      name: 'MissionReport',
      description: 'The standard for evaluating frontier models on government status reporting.',
      metric: 'Mean score',
      rows: [
        { model: 'Gemini 4 Argon', score: 64.1 },
        { model: 'Claude Sonnet 5.5', score: 63.8 },
        { model: 'Claude Fable 5.2', score: 63.8 },
      ],
      href: '#research',
    },
    {
      index: '03',
      name: 'RealmPathology',
      description: 'A pathology report is a diagnosis written in a language most people can’t read.',
      metric: 'Mean score',
      rows: [
        { model: 'Claude Fable 5.1', score: 78.0 },
        { model: 'Claude Sonnet 5.5', score: 77.3 },
        { model: 'Claude Opus 5.5', score: 77.0 },
      ],
      href: '#research',
    },
  ] satisfies Benchmark[],
};

export const experts = {
  title: 'Human brilliance is needed more than ever.',
  subtitle: 'Tap into your expertise to train frontier AI models.',
  cta: { label: 'Join as an expert', href: 'https://micro1.ai' } satisfies Link,
};

export const footer = {
  address: ['3000 El Camino Real', 'Palo Alto, CA 94306'],
  columns: [
    {
      heading: 'Intelligence',
      links: [
        { label: 'Realm', href: '#products' },
        { label: 'Cortex', href: '#products' },
        { label: 'Robotics', href: '#products' },
      ],
    },
    {
      heading: 'Find work',
      links: [
        { label: 'Join as an expert', href: '#experts' },
        { label: 'Opportunities', href: '#experts' },
        { label: 'Refer & earn', href: '#experts' },
        { label: 'Interview prep', href: '#experts' },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'Research', href: '#research' },
        { label: 'Careers', href: '#' },
        { label: 'Blog', href: '#' },
        { label: 'Newsroom', href: '#' },
      ],
    },
    {
      heading: 'Contact',
      links: [
        { label: 'support@micro1.ai', href: 'mailto:support@micro1.ai' },
        { label: 'press@micro1.ai', href: 'mailto:press@micro1.ai' },
      ],
    },
  ] satisfies FooterColumn[],
  legal: [
    { label: 'Sitemap', href: '#' },
    { label: 'Terms & policy', href: '#' },
  ] satisfies Link[],
  social: [
    { label: 'X', href: 'https://x.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'YouTube', href: 'https://youtube.com' },
  ] satisfies Link[],
  copyright: `© ${new Date().getFullYear()} micro1 Inc.`,
};
