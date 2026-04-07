import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function berekenScorePct(correct: number, totaal: number): number {
  if (totaal === 0) return 0
  return Math.round((correct / totaal) * 100)
}

export function isGeslaagd(scorePct: number, drempel = 70): boolean {
  return scorePct >= drempel
}
