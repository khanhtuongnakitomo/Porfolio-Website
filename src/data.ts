/**
 * All site content lives here. Sources: the CV, certificates and project notes in PersonalDocs.
 * Writing rules (see QUALITY.md): plain sentences, real numbers, no em dashes, no "not just X, it's Y",
 * no lists of three adjectives. `pnpm check` flags the common slips.
 */
import photo from './assets/photos/profile.jpg'
import codexPhoto from './assets/photos/codex-hackathon.jpg'
import certDevcamp from './assets/certs/devcamp-champion.jpg'
import certGdgoc from './assets/certs/gdgoc-top30.jpg'
import certAmd3 from './assets/certs/amd-act3.jpg'
import certAmd2 from './assets/certs/amd-act2.jpg'
import certUnesco from './assets/certs/unesco.jpg'
import certAssembly from './assets/certs/assemblyai.jpg'
import certVaioh from './assets/certs/vaioh.jpg'
import certBki from './assets/certs/bki-decision.jpg'

/* ============================================================== About (the landing page) */

export const PROFILE = {
  name: 'Huynh Khanh Tuong',
  firstName: 'Tuong',
  initials: 'KT',
  role: 'AI and backend developer',
  photo: photo as string,
  city: 'Ho Chi Minh City',
  location: 'Ho Chi Minh City, Vietnam',
  timezone: 'UTC+7',
  email: 'tuongnakitomo@gmail.com',
  /** Link to the CV (PDF in public/). */
  cv: '/Huynh_Khanh_Tuong_CV.pdf',
  /** Shown on the ID card. Set `open: false` when you are not looking. */
  availability: { open: true, text: 'Open to internships' },
  /** Year you started building; shown on the ID card. */
  since: 2025,
  languages: ['Vietnamese', 'English'],
  /** The first thing people read: who you are and one result that proves it. */
  intro:
    'I love building things, and I want what I build to make someone’s day a little better. I’m a Computer Science student at UTS in Ho Chi Minh City, and most weekends I’m at a hackathon turning an idea into software that works. In October 2026 my team took 3rd place at the Sea × OpenAI Regional Codex Hackathon Vietnam.',
  bio: [
    'I study Computer Science in the Bachelor of Information Technology at the University of Technology Sydney, taught in Ho Chi Minh City with HCMUT. After my first year my WAM is 86.25 out of 100. So far the courses have covered programming, web systems, discrete maths, networks and business requirements modelling.',
    'I started at UTS in 2025. In 2026 I began entering hackathons and innovation competitions, and one led to the next: a recycling kiosk that checks bottles with a camera, a hands-free coding platform for people with hand disabilities, a weather planning tool running on eight NVIDIA H200 GPUs, and a delivery agent that took 3rd place at the Codex Hackathon.',
    'Each project pushed me into something new. I’ve built backends in FastAPI and Express, trained YOLO models and exported them to ONNX for a Jetson, wired AI agents together with LangGraph, and tuned vLLM to answer faster on a GPU.',
    'Competitions teach me fast, and research keeps me learning between them, like hybrid search over Vietnamese legal text and making a small language model cheaper to run. The goal stays the same: build things that help real people.',
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/khanhtuongnakitomo' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tuong-huynh-978180311/' },
  ],
}

/** Grouped tool list for the "What I build with" section. Logos come from Studio.tsx when one exists. */
export const SKILLS: { title: string; note: string; items: string[] }[] = [
  { title: 'Languages', note: 'What I write every day', items: ['Python', 'TypeScript', 'JavaScript', 'SQL'] },
  { title: 'Backend and data', note: 'APIs and where the data lives', items: ['FastAPI', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Redis', 'Qdrant'] },
  { title: 'AI and machine learning', note: 'Models, agents and serving', items: ['PyTorch', 'YOLO', 'ONNX', 'LangGraph', 'vLLM', 'OpenCV', 'NVIDIA'] },
  { title: 'Frontend and tools', note: 'Interfaces and shipping', items: ['React', 'Next.js', 'Docker', 'Git', 'Firebase', 'Google Cloud'] },
]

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
  prize?: Prize
  summary: string
  outcome: string
  status: 'Live' | 'In beta' | 'Prototype' | 'Archived'
  /** Exactly one project is featured: it gets the feature colour on the landing page. */
  featured?: boolean
  /** Screenshot or photo for the disk label and case study. Import it from src/assets/. */
  image?: string
  blocks: Block[]
  spec: [string, string][]
  stack: string[]
  note: string
}

export const PROJECTS: Project[] = [
  {
    id: 'alodi',
    name: 'Alodi',
    tagline: 'Rescues failed last-mile deliveries',
    year: '2026',
    role: 'Applied AI engineer, team of four',
    prize: {
      result: '3rd place',
      event: 'Sea × OpenAI Regional Codex Hackathon Vietnam',
      year: '2026',
      url: 'https://github.com/khanhtuongnakitomo/TeamDevelarper_Alodi_RegionalCodexHackathon',
    },
    summary:
      'When a delivery fails, one tap from the shipper starts a chat and then a consent-based AI voice call to the buyer. The replies become a delivery window, a drop-off point and a receiver for the next attempt.',
    outcome: '255 automated tests pass on 4,000 simulated orders.',
    status: 'Prototype',
    featured: true,
    blocks: [
      { label: 'Shipper tap', sub: 'Failed delivery reported', kind: 'io' },
      { label: 'Chat and voice call', sub: 'Buyer gives consent first', kind: 'ai' },
      { label: 'Structured reply', sub: 'Window, place, receiver', kind: 'ai' },
      { label: 'Backend rules', sub: 'Unclear cases go to a person', kind: 'human' },
      { label: 'Next attempt', sub: 'Shipper sees the new plan', kind: 'io' },
    ],
    spec: [
      ['Backend', 'FastAPI with rules that limit what the model may change'],
      ['AI', 'OpenAI voice, transcription and structured outputs'],
      ['Tests', '255 automated, run on 4,000 simulated orders'],
      ['Built in', 'One day, 31 October 2026, at Shopee Vietnam'],
    ],
    stack: ['Python', 'FastAPI', 'OpenAI'],
    note: 'The model suggests the change. The rules decide whether it happens.',
  },
  {
    id: 'enablecode',
    name: 'EnableCode',
    tagline: 'Hands-free coding lessons',
    year: '2026',
    role: 'Backend developer, team of five',
    prize: { result: '1st place', event: 'Fessior DevCamp 2026: Prometheus', year: '2026' },
    summary:
      'A block-based coding platform for people with hand disabilities. Learners move the cursor with their head and click with their mouth, and they sign in with their face instead of typing a password.',
    outcome: 'Tested with users with hand disabilities; also submitted to the UNESCO Youth Hackathon 2026.',
    status: 'Prototype',
    blocks: [
      { label: 'Webcam', sub: 'Face landmarks, 9-point calibration', kind: 'io' },
      { label: 'Blockly workspace', sub: 'Lessons built from blocks', kind: 'human' },
      { label: 'Face login', sub: 'InsightFace on ONNX', kind: 'ai' },
      { label: 'Express API', sub: 'Roles for students, teachers, admins', kind: 'human' },
      { label: 'MongoDB Atlas', sub: 'Vector search for face match', kind: 'store' },
    ],
    spec: [
      ['My part', 'Database schemas, lessons, email, face login, streaks'],
      ['Backend', 'Node.js, Express 5, TypeScript, MongoDB Atlas'],
      ['Face login', 'SCRFD and MobileFaceNet in onnxruntime-node, cosine match at 0.8'],
      ['Code runs', 'In a separate Python sandbox, not in the API'],
    ],
    stack: ['TypeScript', 'Express', 'MongoDB', 'ONNX'],
    note: 'I moved face embeddings from Gemini to InsightFace to stop the server running out of memory.',
  },
  {
    id: 'greenguard',
    name: 'GreenGuard and GreenPoint',
    tagline: 'A recycling kiosk with rewards',
    year: '2026',
    role: 'Computer vision and backend',
    prize: { result: 'Consolation prize, U-I DOW track', event: 'Bach Khoa Innovation', year: '2026' },
    summary:
      'Students put a bottle or can into a kiosk. A camera checks the material and whether a plastic bottle still has its cap, label or ring, then shows a signed QR code that the student scans for reward points.',
    outcome: 'Fixing the ONNX decoder cut inference on a blank frame from over 1 second to about 20 ms.',
    status: 'In beta',
    blocks: [
      { label: 'Kiosk camera', sub: 'PC or Jetson Nano', kind: 'io' },
      { label: 'Material check', sub: 'YOLO: PET, aluminium, other', kind: 'ai' },
      { label: 'Bottle check', sub: 'Cap, label, ring; 4 of 7 frames', kind: 'ai' },
      { label: 'Signed QR', sub: 'HMAC, claimed once only', kind: 'human' },
      { label: 'Points and vouchers', sub: 'MongoDB, mobile app', kind: 'store' },
    ],
    spec: [
      ['Vision', 'YOLOv8 oriented boxes, exported to ONNX and TensorRT'],
      ['Data', '7,486 images, mAP50 about 0.79 on the material model'],
      ['Backend', 'Express, TypeScript, MongoDB, JWT, Zod'],
      ['Clients', 'Expo mobile app and a staff dashboard'],
    ],
    stack: ['Python', 'YOLO', 'ONNX', 'TypeScript', 'MongoDB'],
    note: 'The QR shows at once. The kiosk’s record can arrive a moment later, and the claim waits for it.',
  },
  {
    id: 'weatherrise',
    name: 'WeatherRise',
    tagline: 'Weather planning for Da Nang',
    year: '2026',
    role: 'Project manager and system designer, team of four',
    prize: {
      result: 'Top 10 finalist',
      event: 'Vietnam AI Open Hackathon',
      year: '2026',
      url: 'https://github.com/khanhtuongnakitomo/WeatherRise-2026',
    },
    summary:
      'A multi-agent tool that turns weather forecasts into plans for tourism, construction and farming in Da Nang. A rules engine makes the weather decision and a language model explains it in English or Vietnamese.',
    outcome: 'Ran self-hosted NVIDIA models on eight H200 GPUs during the hackathon.',
    status: 'Prototype',
    blocks: [
      { label: 'Request', sub: 'Parsed by Qwen into JSON', kind: 'io' },
      { label: 'Orchestrator', sub: 'LangGraph agents', kind: 'ai' },
      { label: 'Weather fusion', sub: 'Several sources, compared', kind: 'human' },
      { label: 'Knowledge', sub: 'Qdrant, PostgreSQL', kind: 'store' },
      { label: 'Answer', sub: 'Rules first, then Nemotron explains', kind: 'ai' },
    ],
    spec: [
      ['My part', 'Request parser, weather fusion, Vietnamese answers, GPU setup'],
      ['Models', 'Nemotron 120B and Qwen 27B as NVIDIA NIMs on 8 × H200'],
      ['Services', 'FastAPI, MCP gateway, Next.js, Redis, Docker Compose'],
      ['Safety', 'NeMo Guardrails on input and output'],
    ],
    stack: ['Python', 'LangGraph', 'FastAPI', 'Qdrant'],
    note: 'A senior developer from NVIDIA mentored our team during the hackathon.',
  },
  {
    id: 'develarper',
    name: 'Develarper agent',
    tagline: 'An agent that spends few tokens',
    year: '2026',
    role: 'Team Develarper',
    summary:
      'A general-purpose agent for the AMD Developer Hackathon. It answers questions in eight areas while spending as few paid API tokens as possible, by solving what it can locally first.',
    outcome: '93% accuracy on a 200-task test set; the router picked the right path for all 3,235 test prompts.',
    status: 'Prototype',
    blocks: [
      { label: 'Task', sub: 'One of eight kinds', kind: 'io' },
      { label: 'Cache and maths', sub: 'Repeats and sums cost 0 tokens', kind: 'human' },
      { label: 'Local router', sub: 'Qwen 2.5 3B, grammar-limited', kind: 'ai' },
      { label: 'Local answer', sub: 'Sentiment, names, short facts', kind: 'ai' },
      { label: 'Remote model', sub: 'Only for hard maths, code, logic', kind: 'io' },
    ],
    spec: [
      ['Local model', 'Qwen 2.5 3B in 4-bit through llama.cpp, on CPU'],
      ['Remote', 'Fireworks API with short, per-category prompts'],
      ['Safety net', 'Watchdog saves partial results before the time limit'],
      ['Quality', 'mypy strict, pytest, GitHub Actions'],
    ],
    stack: ['Python', 'llama.cpp', 'Docker'],
    note: 'The cheapest token is the one a calculator saves you.',
  },
]

/** Smaller builds: a line each, no case study. Add `prize` to a competition entry. */
export type SideProject = { id: string; name: string; year: string; desc: string; tags: string[]; prize?: Prize; code?: string; live?: string; image?: string }

export const SIDE_PROJECTS: SideProject[] = [
  {
    id: 'roomie',
    name: 'RooMie',
    year: '2026',
    desc: 'A housing and roommate finder for students. I led the team; listings come from three sites through n8n, and roommates are matched by similarity.',
    tags: ['FastAPI', 'Firebase', 'React'],
    prize: { result: 'Top 30', event: 'GDGoC Hackathon Vietnam', year: '2026' },
    code: 'https://github.com/khanhtuongnakitomo/gdgoc-hackaphobia-roomie',
  },
  {
    id: 'lantern',
    name: 'The Lantern',
    year: '2026',
    desc: 'A restaurant voice service that takes orders in several languages and sends them to the kitchen. Built for the AssemblyAI Voice Agent Hackathon.',
    tags: ['Voice AI', 'Team project'],
    code: 'https://github.com/BennedictQuanTon/Team-Develarper---AssemblyAI---Voice-Agent-Hackathon',
  },
  {
    id: 'architecturelab',
    name: 'ArchitectureLab',
    year: '2026',
    desc: 'An AI agent sees only the part of a system diagram you select, runs a failure test and proposes a fix. Only a person can apply it.',
    tags: ['WebMCP', 'React'],
    live: 'https://architecturelab.vercel.app',
  },
  {
    id: 'legal-search',
    name: 'Vietnamese legal search',
    year: '2026',
    desc: 'Finds the laws that answer a question by mixing keyword and meaning search, then reranking the results. Built for the UIT Data Science Challenge.',
    tags: ['Retrieval', 'Python'],
  },
  {
    id: 'airace',
    name: 'AI Race inference tuning',
    year: '2026',
    desc: 'Tuned a vLLM server for the Viettel AI Race on a fixed GPU budget. The score went from 49.81 to about 62.',
    tags: ['vLLM', 'Docker'],
  },
  {
    id: 'scheduleai',
    name: 'ScheduleAI',
    year: '2026',
    desc: 'Two prototypes of a planner where calendar, task list, timer and progress share the same data. You tie blocks together with strings.',
    tags: ['JavaScript', 'Prototype'],
    code: 'https://github.com/khanhtuongnakitomo/ScheduleAI',
  },
]

/* ============================================================== Journey (growing up as a student and developer) */

/** study: a term or the degree; role: a part I played on a team; milestone: a moment that changed something. */
export type JourneyKind = 'study' | 'role' | 'milestone'
export type JourneyItem = {
  year: string
  /** Month it started (1 to 12), only used to order items inside a year. */
  month: number
  /** Shown instead of the year when it says more, e.g. 'Apr to Aug 2026'. */
  when?: string
  kind: JourneyKind
  title: string
  where: string
  detail: string
  /** What I took away from it; shown as a short line under the detail. */
  learned?: string
  /** Optional photo or scan, opened full size on click. */
  proof?: string
}

export const JOURNEY: JourneyItem[] = [
  {
    year: '2026', month: 10, when: 'Oct 2026', kind: 'milestone',
    title: 'Applied AI engineer on Alodi, 3rd place',
    where: 'Sea × OpenAI Regional Codex Hackathon Vietnam',
    detail: 'One day at the Shopee office with a team of four. We built an agent that rescues failed deliveries and kept the AI behind backend rules.',
    learned: 'Writing the rules first made the AI part much easier to trust.',
    proof: codexPhoto,
  },
  {
    year: '2026', month: 7, when: 'Jul to Oct 2026', kind: 'role',
    title: 'Online hackathons with team Develarper',
    where: 'AMD Developer Hackathon ACT II and III, AssemblyAI Voice Agent Hackathon',
    detail: 'Three online hackathons in four months: a token-saving AI agent, a restaurant voice service and an AMD cloud project.',
    learned: 'How to run a small model locally and only pay for the hard questions.',
  },
  {
    year: '2026', month: 6, when: 'Jun to Jul 2026', kind: 'role',
    title: 'Project manager and system designer, WeatherRise',
    where: 'Vietnam AI Open Hackathon, top 10 finalist',
    detail: 'My first time running a team instead of a part of the code. I planned the system, split the work between four people and ran our models on eight NVIDIA H200 GPUs.',
    learned: 'A senior developer from NVIDIA mentored us; I learned to plan the system around GPU memory as well as the code.',
  },
  {
    year: '2026', month: 5, when: 'May 2026 to now', kind: 'role',
    title: 'Computer vision and backend, GreenGuard and GreenPoint',
    where: 'Bach Khoa Innovation 2026',
    detail: 'Trained YOLO models to check bottles and cans, exported them for a Jetson kiosk and connected them to a rewards service with signed QR codes.',
    learned: 'A model that scores well in training can still be slow on the device. Fixing the decoder took it from over a second to about 20 ms.',
  },
  {
    year: '2026', month: 4, when: 'Apr to May 2026', kind: 'role',
    title: 'Team leader, RooMie',
    where: 'GDGoC Hackathon Vietnam, top 30',
    detail: 'The first team I led. We built a housing and roommate finder for students with FastAPI, Firebase and React.',
    learned: 'Leading means deciding what not to build so the team finishes on time.',
  },
  {
    year: '2026', month: 4, when: 'Apr to Aug 2026', kind: 'role',
    title: 'Backend developer, EnableCode',
    where: 'Fessior DevCamp 2026, 1st place',
    detail: 'My first long team project: about 30 commits to a shared TypeScript backend, with pull requests and code review. I built the database schemas, email service, face login and streaks.',
    learned: 'Testing with users with hand disabilities changed what we thought mattered.',
  },
  {
    year: '2026', month: 3, when: 'Mar 2026', kind: 'study',
    title: 'Second term: modelling, maths and networks',
    where: 'UTS, Computer Science',
    detail: 'Business Requirements Modelling, Mathematics 2, Discrete Mathematics and Network Fundamentals. Average 90.5, with High Distinctions in three of the four, and 97 in Mathematics 2.',
    learned: 'Up from 82 the term before, while doing hackathons on the side.',
  },
  {
    year: '2026', month: 6, when: 'Mid 2026', kind: 'milestone',
    title: 'First year done: WAM 86.25',
    where: 'UTS, Computer Science',
    detail: 'Eight subjects, all Distinction or High Distinction. GPA 3.71 out of 4 (converted).',
  },
  {
    year: '2025', month: 10, when: 'Oct to Dec 2025', kind: 'study',
    title: 'First term: programming and the web',
    where: 'UTS, Computer Science',
    detail: 'Programming 1, Web Systems, Mathematics 1 and Communication for IT Professionals. Average 82, with a High Distinction (93) in Programming 1.',
  },
  {
    year: '2025', month: 8, when: 'Aug 2025 to May 2028', kind: 'study',
    title: 'Started the Bachelor of IT, Computer Science major',
    where: 'University of Technology Sydney, taught with HCMUT in Ho Chi Minh City',
    detail: 'A transnational program: UTS degree, taught in Vietnam. Expected to finish in May 2028.',
  },
  {
    year: '2024', month: 6, when: '2024', kind: 'milestone',
    title: 'IELTS 7.0',
    where: 'British Council',
    detail: 'Ready to study in English.',
  },
]

/* ============================================================== Prizes and certificates (bottom of the Work page) */

export type Credential = {
  year: string
  kind: 'prize' | 'certificate'
  title: string
  where: string
  detail: string
  /** Where to verify it online. */
  url?: string
  /** Photo or scan of the certificate, shown as proof and opened full size on click. */
  proof?: string
}

export const CREDENTIALS: Credential[] = [
  { year: '2026', kind: 'prize', title: '3rd place, Regional Codex Hackathon Vietnam', proof: codexPhoto, where: 'Sea and OpenAI', detail: 'Alodi, built in one day with a team of four. The prize was USD 5,000 in OpenAI API credits.' },
  { year: '2026', kind: 'certificate', title: 'AMD Developer Hackathon: ACT III', proof: certAmd3, where: 'lablab.ai', detail: 'Completed and submitted a project, 12 to 18 October 2026.' },
  { year: '2026', kind: 'certificate', title: 'AssemblyAI Voice Agent Hackathon', proof: certAssembly, where: 'lablab.ai', detail: 'Completed and submitted The Lantern, September 2026.' },
  { year: '2026', kind: 'certificate', title: 'AMD Developer Hackathon: ACT II', proof: certAmd2, where: 'lablab.ai', detail: 'Completed and submitted the Develarper agent, track 1, 6 to 13 July 2026.' },
  { year: '2026', kind: 'prize', title: '1st place, Fessior DevCamp 2026: Prometheus', proof: certDevcamp, where: 'Fessior, HCMUT', detail: 'EnableCode, hands-free coding for people with hand disabilities.' },
  { year: '2026', kind: 'certificate', title: 'UNESCO Youth Hackathon 2026', proof: certUnesco, where: 'UNESCO', detail: 'Certificate of participation for EnableCode, 24 October 2026.' },
  { year: '2026', kind: 'prize', title: 'Top 10 finalist, Vietnam AI Open Hackathon', proof: certVaioh, where: 'OpenACC and NVIDIA', detail: 'WeatherRise, June 2026. I managed the team and designed the system.' },
  { year: '2026', kind: 'prize', title: 'Consolation prize, Bach Khoa Innovation', proof: certBki, where: 'HCMUT', detail: 'GreenGuard and GreenPoint, U-I DOW track.' },
  { year: '2026', kind: 'prize', title: 'Top 30, GDGoC Hackathon Vietnam', proof: certGdgoc, where: 'Google Developer Groups on Campus', detail: 'RooMie, with team Hackaphobia. I led the team.' },
  { year: '2024', kind: 'certificate', title: 'IELTS 7.0', where: 'British Council', detail: 'Academic English.' },
]

/* ============================================================== Life (beyond code) */

/** Photos: import them from src/assets/ like the profile photo. Without one, the frame shows the title. */
export type LifeItem = { title: string; text: string; photo?: string; caption?: string }

export const LIFE = {
  intro: 'Outside class, most of my weekends in 2026 went to hackathons. This is where a lot of what I know came from.',
  items: [
    {
      title: 'Hackathon weekends',
      text: 'I spent most weekends of 2026 at hackathons, usually with the same friends from team Develarper. The best day was 31 October at the Shopee office, when we took 3rd place at the Regional Codex Hackathon.',
      photo: codexPhoto,
      caption: 'Regional Codex Hackathon Vietnam, 31 October 2026',
    },
    {
      title: 'Building with users',
      text: 'For EnableCode we tested the platform with people with hand disabilities. Watching someone code with only their head taught me more about design than any lecture.',
      caption: 'EnableCode user testing',
    },
  ] as LifeItem[],
}
