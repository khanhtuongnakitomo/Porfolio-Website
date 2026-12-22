/**
 * Site language: English or Vietnamese. The choice is remembered in this browser; a first visit follows the
 * browser's language. Interface strings live here (UI); the content itself (profile, projects, journey...)
 * is in data.ts, with the Vietnamese text in data.vi.ts.
 */
import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'vi'
const KEY = 'lang'

let lang: Lang = (() => {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'vi') return saved
  } catch {
    /* private mode */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en'
})()
const listeners = new Set<(l: Lang) => void>()

export const getLang = () => lang
export function setLang(next: Lang) {
  if (next === lang) return
  lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* private mode: lasts for this page view */
  }
  document.documentElement.lang = next
  listeners.forEach((l) => l(next))
}
export const toggleLang = () => setLang(lang === 'en' ? 'vi' : 'en')
/** Subscribe to language changes (data.ts uses this to swap the content). */
export const onLang = (cb: (l: Lang) => void) => (listeners.add(cb), () => void listeners.delete(cb))
const subscribe = (cb: () => void) => onLang(cb)
export const useLang = () => useSyncExternalStore(subscribe, getLang)

/** Fill {name} placeholders. */
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))

const EN = {
  nav: {
    about: 'About', work: 'Work', journey: 'Journey', life: 'Life', main: 'Main', menu: 'Menu', close: 'Close', skip: 'Skip to content', home: '{name}, home',
    learning: '43030',
    hints: { about: 'Who I am and what I do', work: 'Projects and prizes', journey: 'Studies and team roles', life: 'Stories from outside class', learning: 'Learning portfolio' },
    preferences: 'Language, sound, theme',
  },
  contactMe: 'Contact me',
  footer: 'Built by hand in {city}.',
  keys: {
    soundOff: 'Turn sound off',
    soundOn: 'Turn sound on',
    soundOnTitle: 'Sound on',
    soundOffTitle: 'Sound off',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
    lightsOff: 'Lights off',
    lightsOn: 'Lights on',
    lang: 'Đổi sang tiếng Việt',
    langTitle: 'Tiếng Việt',
  },
  about: {
    hello: 'Hi, I’m {name}.',
    heroMuted: 'I build AI that knows when to ask a person.',
    seeProjects: 'See my projects',
    downloadCv: 'Download CV',
    film: 'Meet me in 70 seconds',
    filmPlay: 'Play the film',
    filmLabel: 'A short film about {name}',
    glance: 'At a glance',
    record: 'Student record',
    education: 'Education',
    year: 'Year {n}',
    of: 'of {n}',
    yearAria: 'Year {n} of {total}',
    studying: 'Studying',
    campus: 'Campus',
    grades: 'Grades after year one',
    gradesAria: 'Grades: WAM {wam} out of 100, GPA {gpa} out of 4',
    hd: 'High distinctions',
    wamFull: 'Weighted average mark',
    gpaFull: 'Grade point average',
    volume: 'Volume',
    tuning: 'Tuning',
    vol: 'Vol {n}',
    hdOf: '{n} of {total} subjects',
    teamRoles: 'team roles',
    teamsLed: 'teams led',
    prizes: 'prizes',
    fullJourney: 'The full journey',
    more: 'A bit more about me',
    speaks: 'I speak {langs}. The rest of the story is on',
    journeyLink: 'my journey',
    pageAnd: ' page, and what I do outside work is on',
    lifeLink: 'Life',
    proud: 'Projects I’m proud of',
    seeAll: 'See all {n} projects',
    showProject: 'Show project {index} of {total}',
    skills: 'What I build with',
    and: 'and',
  },
  id: { buildingSince: 'Building since {year}', notLooking: 'Not looking right now', basedIn: 'Based in', speaks: 'Speaks', portrait: 'Portrait of {name}' },
  work: {
    title: 'Work',
    muted: 'What I built, and what it won.',
    intro: 'Case files first, then smaller builds, then every prize and certificate at the bottom. Pick Competitions to see only what won a prize, or Personal for the rest.',
    filter: 'Show projects',
    all: 'All',
    personal: 'Personal',
    competitions: 'Competitions',
    result: 'Result',
    builtWith: 'Built with',
    details: 'Details',
    seeIt: 'See it',
    openDemo: 'Open the live demo',
    screenshotSoon: 'Screenshot to come',
    demoClip: '{name} demo clip',
    teamPhoto: '{name}, team photo',
    smaller: 'Smaller builds',
    liveDemo: 'Live demo',
    liveDemoAria: '{name} live demo',
    plateAria: '{result}, {event} {year} (opens the live demo)',
    caseFile: 'Case file {n}: {name}',
    boxTab: 'Work · 2026',
    boxProjects: 'projects',
    boxPrizes: 'prizes',
  },
  drawer: {
    label: 'Parts of this page',
    caseFiles: 'Case files',
    builds: 'Smaller builds',
    prizes: 'Prizes',
    certs: 'Certificates',
    cv: 'My CV',
    ask: 'Do you want to download my CV?',
    note: 'A short PDF with my projects, team roles and grades.',
    yes: 'Download',
    no: 'Not now',
  },
  dock: {
    label: 'Jump to a part of the Work page',
    projects: 'Projects',
    builds: 'Builds',
    prizes: 'Prizes',
    certificates: 'Certificates',
    top: 'Back to top',
    topShort: 'Top',
    dev: 'Dev menu',
  },
  creds: {
    prizes: 'Prizes',
    prizesIntro: '{n} prizes from the projects above. Press a certificate to see it full size.',
    certificates: 'Certificates',
    onRequest: 'Copy available on request',
  },
  journey: {
    title: 'Journey',
    muted: 'From first term to leading teams.',
    intro1: 'What I studied each term, the roles I took on in teams, and what each step taught me, from the start to now. Prizes and certificates are at the bottom of',
    myWork: 'my work',
    intro2: ', and the',
    cvLink: 'full CV is here as a PDF',
    filter: 'Show on the timeline',
    everything: 'Everything',
    study: 'Study',
    roles: 'Team roles',
    milestones: 'Milestones',
    timeline: 'Timeline',
    learned: 'I learned:',
    kind: { study: 'Study', role: 'Team role', milestone: 'Milestone' },
  },
  life: { title: 'Life', muted: 'What I do when I’m not building.', photoSoon: 'Photo to come' },
  contact: {
    heading: 'Hiring an intern, or building a team?',
    text: 'Leave your email and I’ll write back within two working days. Or email me directly at',
    label: 'Your email',
    send: 'Send',
    error: 'Enter an email address, like you@example.com',
    sent: 'Opening your mail app. If nothing happens, write to {email}.',
    subject: 'Hello from your portfolio',
  },
  schem: { kinds: { ai: 'Model', human: 'Built by me', store: 'Storage', io: 'In / out' }, fig: 'Fig.', path: '{name} signal path', mine: 'Mine' },
  media: { pictureSoon: 'Picture to come', soon: '(picture to come)', view: 'View', viewFull: 'View {title} full size', original: 'Open original', close: 'Close' },
}

type Dict = typeof EN

const VI: Dict = {
  nav: {
    about: 'Giới thiệu', work: 'Dự án', journey: 'Hành trình', life: 'Đời sống', main: 'Chính', menu: 'Menu', close: 'Đóng', skip: 'Đến nội dung', home: '{name}, trang chủ',
    learning: '43030',
    hints: { about: 'Về tôi và công việc của tôi', work: 'Các dự án và giải thưởng', journey: 'Việc học và vai trò trong nhóm', life: 'Chuyện ngoài lớp học', learning: 'Hồ sơ học tập' },
    preferences: 'Ngôn ngữ, âm thanh, giao diện',
  },
  contactMe: 'Liên hệ',
  footer: 'Tự tay làm tại {city}.',
  keys: {
    soundOff: 'Tắt âm thanh',
    soundOn: 'Bật âm thanh',
    soundOnTitle: 'Đang bật tiếng',
    soundOffTitle: 'Đang tắt tiếng',
    toDark: 'Chuyển sang chế độ tối',
    toLight: 'Chuyển sang chế độ sáng',
    lightsOff: 'Tắt đèn',
    lightsOn: 'Bật đèn',
    lang: 'Switch to English',
    langTitle: 'English',
  },
  about: {
    hello: 'Xin chào, mình là {name}.',
    heroMuted: 'Mình làm AI biết khi nào cần hỏi con người.',
    seeProjects: 'Xem dự án của mình',
    downloadCv: 'Tải CV',
    film: 'Gặp mình trong 70 giây',
    filmPlay: 'Xem phim',
    filmLabel: 'Phim ngắn về {name}',
    glance: 'Tóm tắt nhanh',
    record: 'Hồ sơ sinh viên',
    education: 'Học vấn',
    year: 'Năm {n}',
    of: 'trên {n}',
    yearAria: 'Năm {n} trên {total}',
    studying: 'Thời gian',
    campus: 'Nơi học',
    grades: 'Điểm sau năm nhất',
    gradesAria: 'Điểm: WAM {wam} trên 100, GPA {gpa} trên 4',
    hd: 'Điểm High Distinction',
    wamFull: 'Điểm trung bình có trọng số',
    gpaFull: 'Điểm trung bình tích lũy',
    volume: 'Âm lượng',
    tuning: 'Dò sóng',
    vol: 'Âm {n}',
    hdOf: '{n} trên {total} môn',
    teamRoles: 'vai trò trong nhóm',
    teamsLed: 'nhóm đã dẫn dắt',
    prizes: 'giải thưởng',
    fullJourney: 'Xem cả hành trình',
    more: 'Thêm một chút về mình',
    speaks: 'Mình nói được {langs}. Phần còn lại của câu chuyện ở trang',
    journeyLink: 'hành trình',
    pageAnd: ', còn những gì mình làm ngoài công việc thì ở trang',
    lifeLink: 'Đời sống',
    proud: 'Những dự án mình tự hào',
    seeAll: 'Xem cả {n} dự án',
    showProject: 'Xem dự án {index} trong tổng số {total}',
    skills: 'Công cụ mình dùng',
    and: 'và',
  },
  id: { buildingSince: 'Làm sản phẩm từ {year}', notLooking: 'Hiện chưa tìm việc', basedIn: 'Sống tại', speaks: 'Ngôn ngữ', portrait: 'Ảnh chân dung của {name}' },
  work: {
    title: 'Dự án',
    muted: 'Những gì mình làm, và những gì đã đạt được.',
    intro: 'Hồ sơ dự án ở trước, rồi đến các dự án nhỏ, cuối trang là toàn bộ giải thưởng và chứng nhận. Chọn Cuộc thi để chỉ xem các dự án đạt giải, hoặc Cá nhân để xem phần còn lại.',
    filter: 'Lọc dự án',
    all: 'Tất cả',
    personal: 'Cá nhân',
    competitions: 'Cuộc thi',
    result: 'Kết quả',
    builtWith: 'Công nghệ',
    details: 'Chi tiết',
    seeIt: 'Xem thử',
    openDemo: 'Mở bản demo',
    screenshotSoon: 'Ảnh chụp sẽ có sau',
    demoClip: 'Video demo {name}',
    teamPhoto: '{name}, ảnh cả nhóm',
    smaller: 'Dự án nhỏ hơn',
    liveDemo: 'Bản demo',
    liveDemoAria: 'Bản demo của {name}',
    plateAria: '{result}, {event} {year} (mở bản demo)',
    caseFile: 'Hồ sơ {n}: {name}',
    boxTab: 'Dự án · 2026',
    boxProjects: 'dự án',
    boxPrizes: 'giải thưởng',
  },
  drawer: {
    label: 'Các phần của trang này',
    caseFiles: 'Hồ sơ dự án',
    builds: 'Dự án nhỏ hơn',
    prizes: 'Giải thưởng',
    certs: 'Chứng nhận',
    cv: 'CV của mình',
    ask: 'Bạn có muốn tải CV của mình không?',
    note: 'Một file PDF ngắn gồm dự án, vai trò trong nhóm và điểm số của mình.',
    yes: 'Tải về',
    no: 'Để sau',
  },
  dock: {
    label: 'Chuyển nhanh đến một phần của trang Dự án',
    projects: 'Dự án',
    builds: 'Dự án nhỏ',
    prizes: 'Giải thưởng',
    certificates: 'Chứng nhận',
    top: 'Lên đầu trang',
    topShort: 'Lên đầu',
    dev: 'Menu thử nghiệm',
  },
  creds: {
    prizes: 'Giải thưởng',
    prizesIntro: '{n} giải thưởng từ các dự án ở trên. Bấm vào chứng nhận để xem ảnh lớn.',
    certificates: 'Chứng nhận',
    onRequest: 'Có bản sao khi được yêu cầu',
  },
  journey: {
    title: 'Hành trình',
    muted: 'Từ học kỳ đầu tiên đến khi dẫn dắt nhóm.',
    intro1: 'Mình đã học gì mỗi học kỳ, nhận những vai trò nào trong nhóm, và mỗi bước dạy mình điều gì, từ lúc bắt đầu đến bây giờ. Giải thưởng và chứng nhận ở cuối trang',
    myWork: 'dự án',
    intro2: ', còn',
    cvLink: 'CV đầy đủ ở đây, dạng PDF',
    filter: 'Lọc dòng thời gian',
    everything: 'Tất cả',
    study: 'Học tập',
    roles: 'Vai trò trong nhóm',
    milestones: 'Cột mốc',
    timeline: 'Dòng thời gian',
    learned: 'Điều mình học được:',
    kind: { study: 'Học tập', role: 'Vai trò trong nhóm', milestone: 'Cột mốc' },
  },
  life: { title: 'Đời sống', muted: 'Những gì mình làm khi không viết code.', photoSoon: 'Ảnh sẽ có sau' },
  contact: {
    heading: 'Bạn đang tìm thực tập sinh, hay đang xây dựng một nhóm?',
    text: 'Để lại email, mình sẽ trả lời trong vòng hai ngày làm việc. Hoặc gửi email trực tiếp cho mình tại',
    label: 'Email của bạn',
    send: 'Gửi',
    error: 'Hãy nhập địa chỉ email, ví dụ you@example.com',
    sent: 'Đang mở ứng dụng email của bạn. Nếu không có gì xảy ra, hãy viết cho mình tại {email}.',
    subject: 'Chào bạn, mình xem portfolio của bạn',
  },
  schem: { kinds: { ai: 'Mô hình', human: 'Mình làm', store: 'Lưu trữ', io: 'Vào / ra' }, fig: 'Hình', path: 'Luồng tín hiệu {name}', mine: 'Của mình' },
  media: { pictureSoon: 'Ảnh sẽ có sau', soon: '(ảnh sẽ có sau)', view: 'Xem', viewFull: 'Xem ảnh lớn {title}', original: 'Mở ảnh gốc', close: 'Đóng' },
}

const DICTS: Record<Lang, Dict> = { en: EN, vi: VI }
/** Interface strings for the current language (re-renders on change). */
export const useT = () => DICTS[useLang()]
/** Same, outside React. */
export const t = () => DICTS[lang]
