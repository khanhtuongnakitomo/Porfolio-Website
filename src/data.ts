export type Block = { label: string; sub: string; kind: 'io' | 'human' | 'ai' | 'store' }
export type Project = {
  id: string
  name: string
  /** "Name — what it does": under 6 words after the dash. */
  tagline: string
  year: string
  role: string
  summary: string
  outcome: string
  status: 'DEPLOYED' | 'IN BETA'
  /** Exactly one project is featured: it gets the feature colour on the homepage. */
  featured?: boolean
  blocks: Block[]
  spec: [string, string][]
  ports: string[]
  stack: string[]
  note: string
}

export const PROJECTS: Project[] = [
  {
    id: 'SCH_01',
    name: 'Ledgerline',
    tagline: 'invoices that reconcile themselves',
    year: '2025',
    role: 'Lead engineer',
    summary:
      'A real-time invoicing and reconciliation engine for mid-size agencies. Replaced four spreadsheets and a weekly two-hour finance ritual.',
    outcome: 'Reconciliation time cut from 2h/week to 6 minutes.',
    status: 'DEPLOYED',
    blocks: [
      { label: 'Bank feeds', sub: 'Plaid + CSV imports', kind: 'io' },
      { label: 'Ingest gateway', sub: 'Normalise, dedupe', kind: 'human' },
      { label: 'Categoriser', sub: 'LLM + rules, human review', kind: 'ai' },
      { label: 'Ledger core', sub: 'Double-entry Postgres', kind: 'store' },
      { label: 'Dashboard', sub: 'Live P&L view', kind: 'io' },
    ],
    spec: [
      ['Runtime', 'Node 22 · Fastify · tRPC'],
      ['Storage', 'Postgres 16 (event-sourced ledger)'],
      ['AI layer', 'Claude for categorisation, 0.92 precision'],
      ['Latency', 'p95 140ms on sync'],
      ['Tests', '1,240 unit · 86 e2e'],
    ],
    ports: [':4000 /api/trpc', ':4001 /webhooks/plaid', 'cron · nightly reconcile'],
    stack: ['TYPESCRIPT', 'POSTGRES', 'TRPC', 'REACT'],
    note: 'the ledger is boring on purpose',
  },
  {
    id: 'SCH_02',
    name: 'Fieldnote',
    tagline: 'surveys that survive no signal',
    year: '2024',
    role: 'Solo build',
    summary:
      'An offline-first survey app for ecologists working without signal. Data syncs cleanly once a device finds a network, even after weeks offline.',
    outcome: '38,000 observations synced with zero conflicts lost.',
    status: 'DEPLOYED',
    blocks: [
      { label: 'Field device', sub: 'React Native, GPS', kind: 'io' },
      { label: 'Local store', sub: 'SQLite + CRDT log', kind: 'store' },
      { label: 'Sync engine', sub: 'Hand-written merge rules', kind: 'human' },
      { label: 'Species hints', sub: 'On-device vision model', kind: 'ai' },
      { label: 'Research API', sub: 'Exports to GBIF', kind: 'io' },
    ],
    spec: [
      ['Client', 'React Native · Expo · SQLite'],
      ['Sync', 'CRDT (Automerge) over HTTPS'],
      ['AI layer', 'TFLite species classifier, on-device'],
      ['Offline', 'Tested for 45 days disconnected'],
      ['Users', '640 researchers, 12 countries'],
    ],
    ports: ['sync · /v2/changes', 'export · GBIF DwC-A', 'bt · peer handoff'],
    stack: ['REACT NATIVE', 'SQLITE', 'CRDT', 'TFLITE'],
    note: 'merge rules drawn on paper first',
  },
  {
    id: 'SCH_03',
    name: 'Patchbay',
    tagline: 'AI drafts reviews, engineers sign',
    featured: true,
    year: '2025',
    role: 'Founding engineer',
    summary:
      'A code review pipeline where AI drafts review notes and engineers approve, edit, or reject them. Built so the human always has the final word.',
    outcome: 'Median PR review time dropped 41% across 9 teams.',
    status: 'IN BETA',
    blocks: [
      { label: 'GitHub PR', sub: 'Webhook trigger', kind: 'io' },
      { label: 'Diff analyser', sub: 'AST-aware chunking', kind: 'human' },
      { label: 'Review drafter', sub: 'Suggested notes', kind: 'ai' },
      { label: 'Engineer gate', sub: 'Approve / edit / reject', kind: 'human' },
      { label: 'Merge', sub: 'Signed review', kind: 'io' },
    ],
    spec: [
      ['Runtime', 'Go 1.23 workers · Redis queues'],
      ['Parsing', 'Tree-sitter, 14 languages'],
      ['AI layer', 'Model-agnostic, eval suite of 900 PRs'],
      ['Guardrail', 'No auto-merge, ever'],
      ['Throughput', '3,200 PRs/day'],
    ],
    ports: [':8080 /hooks/github', 'queue · review.drafts', 'ui · /inbox'],
    stack: ['GO', 'REDIS', 'TREE-SITTER', 'NEXT.JS'],
    note: 'AI drafts it, a human signs it',
  },
]

export const LOG = [
  { when: '2023 — NOW', what: 'Independent product engineer', where: 'Studio Rivera, Lisbon', detail: 'Designing and shipping products end to end for 11 clients.' },
  { when: '2020 — 2023', what: 'Senior engineer, Platform', where: 'Northwind Logistics', detail: 'Led the move from a monolith to six well-bounded services.' },
  { when: '2016 — 2020', what: 'Full-stack engineer', where: 'Brightloop', detail: 'First engineering hire; grew the team from 1 to 14.' },
]

/**
 * Your details. To show your face, drop a photo into src/assets/ and import it here,
 * e.g. `import me from './assets/me.jpg'` then set `photo: me`.
 */
export const PROFILE = {
  name: 'Alex Rivera',
  initials: 'AR',
  role: 'Full-stack product engineer',
  photo: '' as string,
  photoCaption: 'me, mid-sketch',
  location: 'Lisbon, PT · UTC+0',
  email: 'hello@alexrivera.dev',
  /** Link to your CV (PDF). Shown as the "Download CV" pill in the hero. */
  cv: '#',
  available: 'Available from Aug 2025',
  years: 9,
  shipped: '40+',
  languages: ['English', 'Portuguese', 'Spanish'],
  bio: [
    "I'm a product engineer who still starts every project with a pen. Before writing code I sit with the people who will use the thing, sketch the problem and agree on what we're not building.",
    'Then I break the system into small, honest blocks and use AI as a power tool to build, test and refactor them quickly. Every line still passes my review before it ships.',
  ],
  socials: [
    { label: 'GitHub', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Read.cv', href: '#' },
  ],
}

export type SkillGroup = { id: string; title: string; ai?: boolean; skills: { name: string; level: number }[] }

export const SKILLS: SkillGroup[] = [
  {
    id: 'SK_01',
    title: 'Interface',
    skills: [
      { name: 'TypeScript', level: 5 },
      { name: 'React / Next.js', level: 5 },
      { name: 'React Native', level: 4 },
      { name: 'Tailwind / CSS', level: 4 },
      { name: 'Figma', level: 3 },
    ],
  },
  {
    id: 'SK_02',
    title: 'Systems',
    skills: [
      { name: 'Node.js', level: 5 },
      { name: 'PostgreSQL', level: 4 },
      { name: 'Go', level: 4 },
      { name: 'Redis', level: 3 },
      { name: 'GraphQL / tRPC', level: 4 },
    ],
  },
  {
    id: 'SK_03',
    title: 'Infrastructure',
    skills: [
      { name: 'AWS', level: 4 },
      { name: 'Docker', level: 4 },
      { name: 'Terraform', level: 3 },
      { name: 'CI / GitHub Actions', level: 4 },
      { name: 'Observability', level: 3 },
    ],
  },
  {
    id: 'SK_04',
    title: 'AI power tools',
    ai: true,
    skills: [
      { name: 'LLM integration', level: 5 },
      { name: 'Prompt + eval design', level: 4 },
      { name: 'RAG pipelines', level: 4 },
      { name: 'AI-assisted coding', level: 5 },
      { name: 'On-device ML', level: 3 },
    ],
  },
]

export const SOFT_SKILLS = ['Workshop facilitation', 'Clear writing', 'Mentoring juniors', 'Scoping ruthlessly']

export type Award = { year: string; title: string; org: string; detail: string; place: string }

export const AWARDS: Award[] = [
  {
    year: '2025',
    title: 'Best Developer Tool',
    org: 'European AI Product Awards',
    detail: 'Patchbay recognised for keeping engineers in control of AI-drafted code review.',
    place: 'WINNER',
  },
  {
    year: '2024',
    title: 'Open Data Impact Prize',
    org: 'GBIF Ebbe Nielsen Challenge',
    detail: 'Fieldnote helped researchers publish 38k offline observations to open datasets.',
    place: '1ST PLACE',
  },
  {
    year: '2023',
    title: 'Global Hackathon, Fintech Track',
    org: 'ETHLisbon',
    detail: 'Built a working reconciliation prototype in 36 hours with a team of three.',
    place: '2ND PLACE',
  },
  {
    year: '2021',
    title: 'Engineering Excellence Award',
    org: 'Northwind Logistics',
    detail: 'Led the monolith split that cut deploy time from 50 minutes to 7.',
    place: 'INTERNAL',
  },
]

export type Certificate = { title: string; issuer: string; issued: string; credentialId: string; url: string; seal: string }

export const CERTIFICATES: Certificate[] = [
  { title: 'Solutions Architect – Professional', issuer: 'Amazon Web Services', issued: 'Mar 2025', credentialId: 'AWS-SAP-8841-2025', url: '#', seal: 'AWS' },
  { title: 'Professional Cloud Developer', issuer: 'Google Cloud', issued: 'Nov 2024', credentialId: 'GCP-PCD-30217', url: '#', seal: 'GC' },
  { title: 'Certified Kubernetes Application Developer', issuer: 'The Linux Foundation', issued: 'Jun 2024', credentialId: 'CKAD-2400-1187', url: '#', seal: 'LF' },
  { title: 'Deep Learning Specialization', issuer: 'DeepLearning.AI', issued: 'Jan 2024', credentialId: 'DLAI-7HQ2-KX91', url: '#', seal: 'DL' },
  { title: 'Professional Scrum Master I', issuer: 'Scrum.org', issued: 'Sep 2022', credentialId: 'PSM-I-662190', url: '#', seal: 'PSM' },
  { title: 'Terraform Associate', issuer: 'HashiCorp', issued: 'May 2022', credentialId: 'HC-TA-004-5512', url: '#', seal: 'HC' },
]

export type SideProject = { id: string; name: string; year: string; desc: string; tags: string[]; code?: string; live?: string }

export const SIDE_PROJECTS: SideProject[] = [
  { id: 'PRJ_04', name: 'Inkwell', year: '2025', desc: 'A markdown notebook that turns hand-drawn diagrams into editable SVG.', tags: ['CANVAS', 'TS'], code: '#', live: '#' },
  { id: 'PRJ_05', name: 'Tidepool', year: '2024', desc: 'Tide and swell forecasts for Portuguese surf spots, in one glance.', tags: ['NEXT.JS', 'API'], live: '#' },
  { id: 'PRJ_06', name: 'Shelfie', year: '2024', desc: 'Scan a bookshelf photo, get a searchable library. On-device OCR.', tags: ['RN', 'ML'], code: '#' },
  { id: 'PRJ_07', name: 'Quorum', year: '2023', desc: 'Lightweight async decision records for remote teams.', tags: ['GO', 'HTMX'], code: '#', live: '#' },
  { id: 'PRJ_08', name: 'Plotter Club', year: '2023', desc: 'Generative art sketches sent to a pen plotter, shared weekly.', tags: ['P5.JS', 'ART'], live: '#' },
  { id: 'PRJ_09', name: 'evalkit', year: '2025', desc: 'Open-source CLI for regression-testing LLM prompts in CI.', tags: ['OSS', 'AI'], code: '#' },
]

/**
 * "My journey so far" pin board. Items with kind 'photo' show a project picture:
 * drop an image into src/assets/ and import it, then set `photo: myImage`.
 * Positions (x, y, w) are percentages of the board on desktop.
 */
export type JourneyItem = {
  year: string
  title: string
  text: string
  kind: 'photo' | 'sticky' | 'card'
  photo?: string
  color?: 'yellow' | 'orange' | 'blue'
  x: number
  y: number
  w: number
  rot: number
}

export const JOURNEY: JourneyItem[] = [
  { year: '2016', title: 'First line of code', text: 'Hello world in a café, on a borrowed laptop.', kind: 'photo', x: 3, y: 7, w: 19, rot: -4 },
  { year: '2017', title: 'First paid project', text: 'A booking site for a surf school. Still online!', kind: 'sticky', color: 'yellow', x: 27, y: 4, w: 16, rot: 3 },
  { year: '2019', title: 'Brightloop grows to 14', text: 'From solo dev to leading a team.', kind: 'photo', x: 48, y: 9, w: 19, rot: 2 },
  { year: '2020', title: 'Northwind platform', text: 'Split a monolith into six services. Deploys went from 50 to 7 minutes.', kind: 'card', x: 72, y: 5, w: 24, rot: -2 },
  { year: '2021', title: 'Engineering award', text: 'First award, framed above my desk.', kind: 'sticky', color: 'orange', x: 5, y: 56, w: 17, rot: -3 },
  { year: '2023', title: 'Went independent', text: 'Studio Rivera opens its doors in Lisbon.', kind: 'photo', x: 27, y: 50, w: 20, rot: 3 },
  { year: '2024', title: 'Fieldnote ships', text: 'Offline-first app used by 640 researchers.', kind: 'card', x: 52, y: 59, w: 20, rot: -1.5 },
  { year: '2025', title: 'Right now', text: 'Patchbay in beta, and open for new work.', kind: 'photo', x: 77, y: 53, w: 19, rot: 4 },
]

/** Tech strip under the hero: 6–8 tool names, text only. */
export const TECH = ['TypeScript', 'React', 'Node.js', 'Go', 'Postgres', 'Redis', 'AWS', 'Claude']

/** "How I work". Exactly one step is the AI step; it gets the accent highlight. */
export const STEPS = [
  { n: '01', title: 'Vision', who: 'HUMAN', body: 'Talk to the people involved, sketch the problem on paper, decide what not to build.' },
  { n: '02', title: 'Blocks', who: 'HUMAN', body: 'Split the system into small, testable blocks with clear inputs and outputs.' },
  { n: '03', title: 'Hyperboost', who: 'AI + HUMAN', body: 'AI drafts code, tests and refactors at speed. I review every line it writes.', ai: true },
  { n: '04', title: 'Ship', who: 'HUMAN SIGN-OFF', body: 'Measure, document and deploy. Nothing goes live without my sign-off.' },
]
