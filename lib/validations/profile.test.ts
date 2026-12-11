import { describe, expect, it } from 'vitest'
import { profileUpdateSchema } from './profile'

function validInput() {
  return {
    fullName: 'Maya Okafor',
    headline: 'Frontend Engineer',
    skills: ['React', 'TypeScript'],
    summary: 'Experienced.',
    preferredLocation: 'London, UK',
    workArrangement: 'hybrid',
  }
}

describe('profileUpdateSchema', () => {
  it('accepts a valid profile', () => {
    expect(profileUpdateSchema.safeParse(validInput()).success).toBe(true)
  })

  it('accepts empty optional fields and empty skills', () => {
    const input = { ...validInput(), headline: '', summary: '', preferredLocation: '', skills: [] }
    expect(profileUpdateSchema.safeParse(input).success).toBe(true)
  })

  it('accepts workArrangement "any"', () => {
    expect(profileUpdateSchema.safeParse({ ...validInput(), workArrangement: 'any' }).success).toBe(true)
  })

  it('rejects empty fullName', () => {
    expect(profileUpdateSchema.safeParse({ ...validInput(), fullName: '   ' }).success).toBe(false)
  })

  it('rejects invalid workArrangement', () => {
    expect(profileUpdateSchema.safeParse({ ...validInput(), workArrangement: 'flexible' }).success).toBe(false)
  })

  it('rejects empty or overlong skill entries', () => {
    expect(profileUpdateSchema.safeParse({ ...validInput(), skills: [''] }).success).toBe(false)
    expect(profileUpdateSchema.safeParse({ ...validInput(), skills: ['x'.repeat(41)] }).success).toBe(false)
  })

  it('rejects too many skills', () => {
    expect(profileUpdateSchema.safeParse({ ...validInput(), skills: Array(51).fill('skill') }).success).toBe(false)
  })
})
