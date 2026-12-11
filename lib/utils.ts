import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseSkills(input: string): string[] {
  return Array.from(new Set(input.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)))
}
