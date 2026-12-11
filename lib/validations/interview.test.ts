import { describe, expect, it } from 'vitest'
import { interviewInputSchema } from './interview'

const UUID = '123e4567-e89b-12d3-a456-426614174000'

function validInput() {
  return {
    applicationId: UUID,
    date: '2026-12-10',
    time: '10:00',
    durationMinutes: 60,
    type: 'video',
    interviewer: 'Sam Patel',
    prepNotes: '',
  }
}

describe('interviewInputSchema', () => {
  it('accepts a valid input', () => {
    expect(interviewInputSchema.safeParse(validInput()).success).toBe(true)
  })

  it('accepts empty interviewer and prepNotes', () => {
    expect(interviewInputSchema.safeParse({ ...validInput(), interviewer: '', prepNotes: '' }).success).toBe(true)
  })

  it('rejects a non-UUID applicationId', () => {
    expect(interviewInputSchema.safeParse({ ...validInput(), applicationId: 'not-a-uuid' }).success).toBe(false)
  })

  it('rejects malformed date and time', () => {
    expect(interviewInputSchema.safeParse({ ...validInput(), date: '10/12/2026' }).success).toBe(false)
    expect(interviewInputSchema.safeParse({ ...validInput(), time: '10am' }).success).toBe(false)
  })

  it('rejects invalid durationMinutes', () => {
    expect(interviewInputSchema.safeParse({ ...validInput(), durationMinutes: 0 }).success).toBe(false)
    expect(interviewInputSchema.safeParse({ ...validInput(), durationMinutes: 2.5 }).success).toBe(false)
    expect(interviewInputSchema.safeParse({ ...validInput(), durationMinutes: 601 }).success).toBe(false)
  })

  it('rejects an invalid interview type', () => {
    expect(interviewInputSchema.safeParse({ ...validInput(), type: 'panel' }).success).toBe(true)
    expect(interviewInputSchema.safeParse({ ...validInput(), type: 'assessment' }).success).toBe(false)
  })
})
