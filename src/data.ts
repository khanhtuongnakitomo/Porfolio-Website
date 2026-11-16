/**
 * All site content lives here. Everything below is SAMPLE content: replace it with your own.
 * Writing rules (see QUALITY.md): plain sentences, real numbers, no em dashes, no "not just X, it's Y",
 * no lists of three adjectives. `pnpm check` flags the common slips.
 */

/* ============================================================== About (the landing page) */

/**
 * Your details. To show your face, drop a photo into src/assets/ and import it here,
 * e.g. `import me from './assets/me.jpg'` then set `photo: me`.
 */
export const PROFILE = {
  name: 'Alex Rivera',
  firstName: 'Alex',
  initials: 'AR',
  role: 'Full-stack product engineer',
  photo: '' as string,
  city: 'Lisbon',
  location: 'Lisbon, Portugal',
  timezone: 'UTC+0',
  email: 'hello@alexrivera.dev',
  /** Link to your CV (PDF). */
  cv: '#',
  /** Shown on the ID card. Set `open: false` when you are not looking. */
  availability: { open: true, text: 'Open to work from August 2025' },
  years: 9,
  /** Year you started building; shown on the ID card. */
  since: 2016,
  languages: ['English', 'Portuguese', 'Spanish'],
  /** The first thing people read: who you are and one result that proves it. */
  intro:
    'I’ve spent nine years building web and mobile products for small teams. My last hackathon project came 2nd of 80 teams and grew into an invoicing engine that agencies use every week.',
  bio: [
    'I started programming in 2016 on a borrowed laptop in a café in Lisbon, building a booking site for a surf school. It is still online.',
    'Since then I’ve been the first engineer at a startup, led a platform team through a hard migration, and gone independent. I like work where the people using the software can’t afford for it to break, like a finance team closing the month or a researcher a week away from the nearest signal.',
    'Before I write code I sit with the people who will use the thing and agree on what we are not building. I use AI tools where they save time, and I review everything that ships.',
  ],
  socials: [
    { label: 'GitHub', href: '#' },
    { label: 'LinkedIn', href: '#' },
  ],
}

/** Two honest levels instead of ratings. */
export const SKILLS = {
  daily: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'React Native', 'Tailwind CSS'],
  shipped: ['Go', 'Redis', 'AWS', 'Docker', 'Terraform', 'GitHub Actions', 'tRPC', 'LLM integration'],
}

/** Toolbox stickers: logos only (see Studio.tsx for the logo map). */
export const TECH = ['TypeScript', 'React', 'Node.js', 'Go', 'Postgres', 'Redis', 'AWS', 'Claude']

/* ============================================================== Projects */

export type Block = { label: string; sub: string; kind: 'io' | 'human' | 'ai' | 'store' }

/** A prize turns a project into a competition project: it gets the prize badge and the Competitions filter. */
export type Prize = { result: string; event: string; year: string; url?: string }

export type Project = {
  id: string
  name: string
  /** Short line under the name: what it does, under 6 words. */
  tagline: string
  year: string
  role: string
  /** Your own project (not for an employer or client). */
  personal?: boolean
  prize?: Prize
  summary: string
  outcome: string
  status: 'Live' | 'In beta' | 'Archived'
  /** Exactly one project is featured: it gets the feature colour on the landing page. */
  featured?: boolean
  blocks: Block[]
  spec: [string, string][]
  stack: string[]
  note: string
}

export const PROJECTS: Project[] = [
  {
    id: 'ledgerline',
    name: 'Ledgerline',
    tagline: 'Invoicing that reconciles itself',
    year: '2023',
    role: 'Team of three, then lead engineer',
    prize: { result: '2nd of 80 teams', event: 'ETHLisbon hackathon, fintech track', year: '2023' },
    summary:
      'Built in 36 hours at a hackathon with two friends, then turned into a product for mid-size agencies. It replaced four spreadsheets and a two-hour finance meeting every Friday.',
    outcome: 'Reconciliation went from 2 hours a week to 6 minutes.',
    status: 'Live',
    featured: true,
    blocks: [
      { label: 'Bank feeds', sub: 'Plaid and CSV imports', kind: 'io' },
      { label: 'Ingest gateway', sub: 'Normalise, dedupe', kind: 'human' },
      { label: 'Categoriser', sub: 'Rules first, model for the rest', kind: 'ai' },
      { label: 'Ledger core', sub: 'Double-entry Postgres', kind: 'store' },
      { label: 'Dashboard', sub: 'Live P&L view', kind: 'io' },
    ],
    spec: [
      ['Runtime', 'Node 22, Fastify, tRPC'],
      ['Storage', 'Postgres 16, event-sourced ledger'],
      ['Categorising', 'Rules engine plus an LLM fallback at 0.92 precision'],
      ['Latency', 'p95 of 140 ms on sync'],
      ['Tests', '1,240 unit and 86 end-to-end'],
    ],
    stack: ['TypeScript', 'Postgres', 'tRPC', 'React'],
    note: 'The ledger is boring on purpose.',
  },
  {
    id: 'fieldnote',
    name: 'Fieldnote',
    tagline: 'Surveys that work without signal',
    year: '2024',
    role: 'Solo build',
    personal: true,
    prize: { result: '1st place', event: 'GBIF Ebbe Nielsen Challenge', year: '2024' },
    summary:
      'An offline-first survey app for ecologists. Researchers record observations for weeks without a connection, and the data syncs cleanly once a phone finds a network.',
    outcome: '38,000 observations synced with no lost edits.',
    status: 'Live',
    blocks: [
      { label: 'Field device', sub: 'React Native, GPS', kind: 'io' },
      { label: 'Local store', sub: 'SQLite with a CRDT log', kind: 'store' },
      { label: 'Sync engine', sub: 'Hand-written merge rules', kind: 'human' },
      { label: 'Species hints', sub: 'On-device vision model', kind: 'ai' },
      { label: 'Research API', sub: 'Exports to GBIF', kind: 'io' },
    ],
    spec: [
      ['Client', 'React Native, Expo, SQLite'],
      ['Sync', 'Automerge CRDT over HTTPS'],
      ['Species hints', 'TFLite classifier running on the phone'],
      ['Offline', 'Tested for 45 days disconnected'],
      ['Users', '640 researchers in 12 countries'],
    ],
    stack: ['React Native', 'SQLite', 'CRDT'],
    note: 'I drew the merge rules on paper before writing any of them.',
  },
  {
    id: 'patchbay',
    name: 'Patchbay',
    tagline: 'Faster code review for busy teams',
    year: '2025',
    role: 'Founding engineer',
    prize: { result: 'Winner, Best Developer Tool', event: 'European Product Awards', year: '2025' },
    summary:
      'A code review assistant that drafts review notes on pull requests. Engineers approve, edit or delete each note before anything is posted.',
    outcome: 'Median review time dropped 41% across 9 teams.',
    status: 'In beta',
    blocks: [
      { label: 'GitHub PR', sub: 'Webhook trigger', kind: 'io' },
      { label: 'Diff analyser', sub: 'Syntax-aware chunking', kind: 'human' },
      { label: 'Note drafter', sub: 'Suggested comments', kind: 'ai' },
      { label: 'Engineer check', sub: 'Approve, edit, delete', kind: 'human' },
      { label: 'Merge', sub: 'Signed review', kind: 'io' },
    ],
    spec: [
      ['Runtime', 'Go 1.23 workers, Redis queues'],
      ['Parsing', 'Tree-sitter for 14 languages'],
      ['Drafting', 'Model-agnostic, checked against 900 real PRs'],
      ['Rule', 'It never merges anything on its own'],
      ['Throughput', '3,200 PRs a day'],
    ],
    stack: ['Go', 'Redis', 'Tree-sitter'],
    note: 'Every note it posts has a person’s name on it.',
  },
]

/** Smaller builds: a line each, no case study. Add `prize` to a competition entry. */
export type SideProject = { id: string; name: string; year: string; desc: string; tags: string[]; prize?: Prize; code?: string; live?: string }

export const SIDE_PROJECTS: SideProject[] = [
  { id: 'inkwell', name: 'Inkwell', year: '2025', desc: 'A markdown notebook that turns hand-drawn diagrams into editable SVG.', tags: ['Canvas', 'TypeScript'], code: '#', live: '#' },
  { id: 'evalkit', name: 'evalkit', year: '2025', desc: 'A command-line tool that re-runs LLM prompts in CI and flags changed answers.', tags: ['Open source'], code: '#' },
  {
    id: 'stoplight',
    name: 'Stoplight',
    year: '2024',
    desc: 'A live map of Lisbon tram delays, built in one weekend from open city data.',
    tags: ['Open data', 'Maps'],
    prize: { result: 'People’s choice', event: 'Lisbon Open Data Weekend', year: '2024' },
    live: '#',
  },
  { id: 'tidepool', name: 'Tidepool', year: '2024', desc: 'Tide and swell forecasts for Portuguese surf spots on one screen.', tags: ['Next.js'], live: '#' },
  { id: 'shelfie', name: 'Shelfie', year: '2024', desc: 'Photograph a bookshelf and get a searchable list of your books.', tags: ['React Native', 'OCR'], code: '#' },
  { id: 'quorum', name: 'Quorum', year: '2023', desc: 'Short written decision records for remote teams.', tags: ['Go', 'HTMX'], code: '#', live: '#' },
]

/* ============================================================== Journey */

export type JourneyKind = 'work' | 'study' | 'milestone' | 'certificate' | 'award'
export type JourneyItem = {
  year: string
  /** End of a span ('now' for a current role). Leave out for one-off events. */
  to?: string
  kind: JourneyKind
  title: string
  where: string
  detail: string
  /** For certificates: where to verify it. */
  url?: string
}

export const JOURNEY: JourneyItem[] = [
  { year: '2025', kind: 'certificate', title: 'AWS Solutions Architect Professional', where: 'Amazon Web Services', detail: 'Credential AWS-SAP-8841-2025.', url: '#' },
  { year: '2023', to: 'now', kind: 'work', title: 'Independent product engineer', where: 'Studio Rivera, Lisbon', detail: 'Design and build products end to end for 11 clients so far.' },
  { year: '2023', kind: 'milestone', title: 'Went independent', where: 'Lisbon', detail: 'Left a steady job to work directly with small teams.' },
  { year: '2024', kind: 'certificate', title: 'Certified Kubernetes Application Developer', where: 'The Linux Foundation', detail: 'Credential CKAD-2400-1187.', url: '#' },
  { year: '2021', kind: 'award', title: 'Engineering Excellence Award', where: 'Northwind Logistics', detail: 'For the monolith split that cut deploy time from 50 minutes to 7.' },
  { year: '2020', to: '2023', kind: 'work', title: 'Senior engineer, Platform', where: 'Northwind Logistics', detail: 'Led the split of a monolith into six services. Deploys went from 50 minutes to 7.' },
  { year: '2016', to: '2020', kind: 'work', title: 'Full-stack engineer', where: 'Brightloop', detail: 'First engineering hire. Helped grow the team from 1 to 14.' },
  { year: '2017', kind: 'milestone', title: 'First paid project', where: 'Lisbon', detail: 'A booking site for a surf school. It is still online.' },
  { year: '2012', to: '2016', kind: 'study', title: 'BSc Computer Science', where: 'University of Lisbon', detail: 'Final project: a route planner for the city’s night buses.' },
]

/* ============================================================== Life (beyond code) */

/** Photos: import them from src/assets/ like the profile photo. Without one, the frame shows the title. */
export type LifeItem = { title: string; text: string; photo?: string; caption?: string }

export const LIFE = {
  intro:
    'Most of my good ideas arrive away from the screen. This is what fills the rest of my week, and some of it ends up in the work.',
  items: [
    {
      title: 'Surfing before work',
      text: 'Carcavelos at seven, most weekdays from May to October. Tidepool started because I was tired of checking four forecast sites before getting in the water.',
      caption: 'Carcavelos, a calm morning',
    },
    {
      title: 'Pen plotter drawings',
      text: 'I write small programs that draw, then let an old plotter put them on paper. A group of friends shares one new drawing every week.',
      caption: 'Plot number 112',
    },
    {
      title: 'Teaching kids to code',
      text: 'On Saturday mornings I help run a free coding club at the local library. Watching a ten-year-old debug is the best lesson in patience I know.',
      caption: 'Saturday club at the library',
    },
    {
      title: 'Reading on the tram',
      text: 'Mostly history and the occasional design book. Right now it is a history of the Lisbon earthquake of 1755.',
      caption: 'Line 28, the long way round',
    },
  ] as LifeItem[],
}
