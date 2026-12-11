import { describe, expect, it } from 'vitest'
import { analysisResultSchema, analyzeInputSchema } from './analysis'

function validResult() {
  return {
    summary: 'Concise overview.',
    requiredSkills: ['React', 'TypeScript'],
    preferredSkills: ['GraphQL'],
    candidateMatches: ['React'],
    potentialGaps: ['GraphQL'],
    interviewTopics: ['System design'],
    preparationTips: ['Review system design.'],
  }
}

describe('analysisResultSchema', () => {
  it('accepts a valid result', () => {
    expect(analysisResultSchema.safeParse(validResult()).success).toBe(true)
  })

  it('requires all seven fields', () => {
    const withoutSummary = Object.fromEntries(Object.entries(validResult()).filter(([key]) => key !== 'summary'))
    expect(analysisResultSchema.safeParse(withoutSummary).success).toBe(false)
    expect(analysisResultSchema.safeParse({ ...validResult(), summary: '' }).success).toBe(false)
  })

  it('rejects unexpected fields', () => {
    expect(analysisResultSchema.safeParse({ ...validResult(), matchScore: 82 }).success).toBe(false)
  })

  it('rejects non-string array elements', () => {
    expect(analysisResultSchema.safeParse({ ...validResult(), requiredSkills: [1] }).success).toBe(false)
  })

  it('rejects empty array elements', () => {
    expect(analysisResultSchema.safeParse({ ...validResult(), requiredSkills: [''] }).success).toBe(false)
  })

  it('rejects overlong summary and skill strings', () => {
    expect(analysisResultSchema.safeParse({ ...validResult(), summary: 'x'.repeat(2001) }).success).toBe(false)
    expect(analysisResultSchema.safeParse({ ...validResult(), requiredSkills: ['x'.repeat(161)] }).success).toBe(false)
  })

  it('rejects too many array entries', () => {
    expect(analysisResultSchema.safeParse({ ...validResult(), requiredSkills: Array(31).fill('skill') }).success).toBe(false)
  })
})

describe('analyzeInputSchema', () => {
  it('accepts a valid input with skills', () => {
    expect(analyzeInputSchema.safeParse({ jobTitle: 'Engineer', description: 'desc', candidateSkills: ['React'] }).success).toBe(true)
  })

  it('accepts empty candidateSkills (matching is optional)', () => {
    expect(analyzeInputSchema.safeParse({ jobTitle: 'Engineer', description: 'desc', candidateSkills: [] }).success).toBe(true)
  })

  it('rejects an empty jobTitle', () => {
    expect(analyzeInputSchema.safeParse({ jobTitle: '', description: 'desc', candidateSkills: [] }).success).toBe(false)
  })

  it('rejects an overlong description', () => {
    expect(analyzeInputSchema.safeParse({ jobTitle: 'Engineer', description: 'x'.repeat(10001), candidateSkills: [] }).success).toBe(false)
  })
})
