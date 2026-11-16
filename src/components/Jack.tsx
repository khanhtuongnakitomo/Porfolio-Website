/**
 * "Jack", the nickname, written in the same monoline cursive as the hello greeting (one pen, round tips,
 * the J's top loop and descender, the tall loop of the k). Static: drawn, not animated.
 */
export const JACK_STROKES = [
  // J: entry flick, top bar with a small loop, long stem, descender loop that runs into the a
  'M58 62C76 34 120 18 168 20C196 21 206 34 196 52C186 70 160 74 150 60C140 46 160 28 186 22M196 30C188 92 170 160 140 206C122 232 92 238 80 222C68 206 86 188 118 180C150 172 182 168 206 160',
  // a: bowl and stem
  'M206 160C214 130 236 106 258 106C276 106 280 124 272 146C262 174 244 190 228 190C210 190 206 170 214 150C224 124 250 108 270 110C266 140 262 168 264 182C266 194 278 196 290 186C300 178 306 166 310 156',
  // c
  'M310 156C318 128 336 106 356 104C368 103 372 112 366 120M354 104C330 108 314 136 318 162C322 186 344 192 364 182C374 177 380 170 386 160',
  // k: tall loop, then the arm and the leg
  'M386 160C404 120 428 66 430 36C431 16 420 10 410 22C398 38 392 90 388 132C385 160 384 178 384 192M386 158C398 136 420 120 434 124C446 128 442 146 424 152C412 156 400 154 392 150C406 160 418 180 432 190C440 195 450 192 458 184',
]

export function Jack({ className = '', strokeWidth = 14.9, title = 'Jack' }: { className?: string; strokeWidth?: number; title?: string }) {
  return (
    <svg viewBox="40 0 430 250" className={className} role="img" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <title>{title}</title>
      {JACK_STROKES.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}
