import { z } from 'zod'

// Skill / qualification labels (required/preferred skills). These are concise
// labels or short phrases such as "Standard First Aid and CPR", "Grade 12
// education", or "Experience providing resident support". Bounded but generous
// enough for realistic experience/education requirements.
const skillString = z.string().trim().min(1).max(160)

// Longer natural-language entries (candidate notes, gaps, topics, tips). The
// model legitimately returns explanatory sentences here — e.g. "candidate
// matching is limited because no candidate skills were supplied".
const textString = z.string().trim().min(1).max(300)

/**
 * The validated JSON structure the model must return. Rejects unexpected
 * fields. Does not include jobTitle, company, analysedAt, or matchScore —
 * those are stored separately or derived server-side.
 */
export const analysisResultSchema = z
  .object({
    summary: z.string().trim().min(1).max(2000),
    requiredSkills: z.array(skillString).max(30),
    preferredSkills: z.array(skillString).max(30),
    candidateMatches: z.array(textString).max(30),
    potentialGaps: z.array(textString).max(30),
    interviewTopics: z.array(textString).max(20),
    preparationTips: z.array(textString).max(20),
  })
  .strict()

export type AnalysisResult = z.infer<typeof analysisResultSchema>

export const analyzeInputSchema = z.object({
  jobTitle: z.string().trim().min(1).max(160),
  description: z.string().trim().max(10000),
  candidateSkills: z.array(z.string().trim().min(1).max(80)).max(50),
})

export type AnalyzeInputData = z.infer<typeof analyzeInputSchema>
