export type Theme = 'paper' | 'hybrid' | 'blueprint'

export const MODES: { id: Theme; label: string; short: string }[] = [
  { id: 'paper', label: 'Paper', short: 'PAPER' },
  { id: 'hybrid', label: 'Hybrid', short: 'HYBRID' },
  { id: 'blueprint', label: 'Digital', short: 'DIGITAL' },
]
