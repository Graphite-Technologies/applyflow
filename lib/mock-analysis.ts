import { nowIso } from './dates'
import type { AiAnalysis } from './types'

const SKILL_LIBRARY = [
  'React', 'TypeScript', 'JavaScript', 'Next.js', 'Node.js', 'GraphQL', 'REST APIs', 'CSS', 'Tailwind CSS',
  'Accessibility', 'Testing', 'Jest', 'Playwright', 'Design systems', 'Performance', 'Python', 'SQL',
  'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Figma', 'Product thinking', 'Mentoring',
  'System design', 'Go', 'Data visualisation', 'Analytics', 'Agile', 'Stakeholder management',
]

const PREFERRED_HINTS = ['nice to have', 'bonus', 'preferred', 'plus', 'ideally']

const DEFAULT_REQUIRED = ['TypeScript', 'React', 'Testing', 'Accessibility', 'System design']
const DEFAULT_PREFERRED = ['GraphQL', 'Design systems', 'Performance']

function normalise(s: string) {
  return s.trim().toLowerCase()
}

export function parseSkills(input: string): string[] {
  return Array.from(new Set(input.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)))
}

/**
 * Deterministic stand-in for a real model call: scans the description for known skills and
 * splits them into required/preferred based on surrounding wording.
 */
export function runMockAnalysis(jobTitle: string, description: string, candidateSkills: string[]): AiAnalysis {
  const text = description.toLowerCase()
  const sentences = text.split(/[.\n]/)
  const found = SKILL_LIBRARY.filter((skill) => text.includes(skill.toLowerCase()))

  const preferred = found.filter((skill) =>
    sentences.some((s) => s.includes(skill.toLowerCase()) && PREFERRED_HINTS.some((h) => s.includes(h))),
  )
  let required = found.filter((s) => !preferred.includes(s))
  let preferredSkills = preferred

  if (required.length < 3) required = Array.from(new Set([...required, ...DEFAULT_REQUIRED])).slice(0, 6)
  if (preferredSkills.length === 0) preferredSkills = DEFAULT_PREFERRED.filter((s) => !required.includes(s))

  const declared = new Set(candidateSkills.map(normalise))
  const all = [...required, ...preferredSkills]
  const matchingSkills = all.filter((s) => declared.has(normalise(s)))
  const skillGaps = required.filter((s) => !declared.has(normalise(s)))

  const requiredMatched = required.filter((s) => declared.has(normalise(s))).length
  const preferredMatched = preferredSkills.filter((s) => declared.has(normalise(s))).length
  const matchScore = Math.round(
    (requiredMatched / Math.max(required.length, 1)) * 80 + (preferredMatched / Math.max(preferredSkills.length, 1)) * 20,
  )

  const title = jobTitle.trim() || 'this role'
  const seniority = /senior|staff|lead|principal/i.test(title) ? 'senior' : 'mid-level'

  return {
    jobTitle: title,
    summary: `A ${seniority} ${title} position focused on building and maintaining product features with ${required
      .slice(0, 3)
      .join(', ')}. The team values ownership, collaboration with design and product, and a strong quality bar for user-facing work.`,
    requiredSkills: required,
    preferredSkills,
    matchingSkills,
    skillGaps,
    interviewTopics: [
      `Walk through a project where you used ${required[0]} at scale`,
      'System design: structuring a feature from API to UI',
      'Debugging and performance trade-offs you have made',
      'How you collaborate with designers and product managers',
      seniority === 'senior' ? 'Mentoring, code review and raising team standards' : 'How you learn new tools and ask for feedback',
    ],
    recommendations: [
      skillGaps.length
        ? `Prepare an honest story about how you would ramp up on ${skillGaps.slice(0, 2).join(' and ')}.`
        : 'Your declared skills cover the core requirements — lead with concrete impact metrics.',
      'Pick two portfolio projects and rehearse a 2-minute walkthrough of each.',
      'Research the company’s product and prepare three thoughtful questions.',
      'Practise one system design exercise out loud, focusing on trade-offs.',
    ],
    matchScore,
    analysedAt: nowIso(),
  }
}
