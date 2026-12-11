import { describe, expect, it } from 'vitest'
import { noteInputSchema } from './note'

const UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('noteInputSchema', () => {
  it('accepts a valid note', () => {
    expect(noteInputSchema.safeParse({ applicationId: UUID, content: 'Spoke with the recruiter.' }).success).toBe(true)
  })

  it('rejects empty/whitespace content', () => {
    expect(noteInputSchema.safeParse({ applicationId: UUID, content: '' }).success).toBe(false)
    expect(noteInputSchema.safeParse({ applicationId: UUID, content: '   ' }).success).toBe(false)
  })

  it('rejects a non-UUID applicationId', () => {
    expect(noteInputSchema.safeParse({ applicationId: 'nope', content: 'hello' }).success).toBe(false)
  })

  it('rejects overlong content', () => {
    expect(noteInputSchema.safeParse({ applicationId: UUID, content: 'x'.repeat(2001) }).success).toBe(false)
  })
})
