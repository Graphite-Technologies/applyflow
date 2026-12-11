import { describe, expect, it } from 'vitest'
import { applicationInputSchema, applicationStatusSchema } from './application'

function validInput() {
  return {
    company: 'Acme',
    title: 'Engineer',
    location: '',
    workArrangement: 'remote',
    status: 'applied',
    jobUrl: '',
    appliedDate: '2026-12-10',
    followUpDate: null,
    salary: '',
    description: '',
  }
}

describe('applicationInputSchema', () => {
  it('accepts a valid input', () => {
    expect(applicationInputSchema.safeParse(validInput()).success).toBe(true)
  })

  it('accepts null dates and empty optional strings', () => {
    const input = { ...validInput(), appliedDate: null, followUpDate: null, location: '', salary: '' }
    expect(applicationInputSchema.safeParse(input).success).toBe(true)
  })

  it('rejects missing company and title', () => {
    expect(applicationInputSchema.safeParse({ ...validInput(), company: '  ' }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), title: '' }).success).toBe(false)
  })

  it('rejects invalid enums', () => {
    expect(applicationInputSchema.safeParse({ ...validInput(), workArrangement: 'fulltime' }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), status: 'pending' }).success).toBe(false)
  })

  it('rejects invalid URLs', () => {
    expect(applicationInputSchema.safeParse({ ...validInput(), jobUrl: 'not-a-url' }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), jobUrl: 'ftp://x.com' }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), jobUrl: 'https://x.com' }).success).toBe(true)
  })

  it('rejects malformed dates', () => {
    expect(applicationInputSchema.safeParse({ ...validInput(), appliedDate: '10/12/2026' }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), followUpDate: '' }).success).toBe(false)
  })

  it('rejects overlong company and description', () => {
    expect(applicationInputSchema.safeParse({ ...validInput(), company: 'x'.repeat(121) }).success).toBe(false)
    expect(applicationInputSchema.safeParse({ ...validInput(), description: 'x'.repeat(10001) }).success).toBe(false)
  })
})

describe('applicationStatusSchema', () => {
  it('accepts all valid statuses', () => {
    for (const status of ['saved', 'applied', 'interview', 'offer', 'rejected']) {
      expect(applicationStatusSchema.safeParse(status).success).toBe(true)
    }
  })

  it('rejects invalid statuses', () => {
    expect(applicationStatusSchema.safeParse('pending').success).toBe(false)
    expect(applicationStatusSchema.safeParse('').success).toBe(false)
  })
})
