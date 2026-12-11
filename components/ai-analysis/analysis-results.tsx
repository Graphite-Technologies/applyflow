import { CheckCircle2, CircleAlert, Lightbulb, MessagesSquare } from 'lucide-react'
import { formatDate } from '@/lib/dates'
import type { AiAnalysis } from '@/lib/types'
import { cn } from '@/lib/utils'

function SkillList({ skills, tone = 'neutral' }: { skills: string[]; tone?: 'neutral' | 'match' | 'gap' }) {
  if (skills.length === 0) return <p className="text-sm text-muted-foreground">None identified.</p>
  return (
    <ul className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <li
          key={skill}
          className={cn(
            'inline-flex min-h-7 max-w-full min-w-0 items-center rounded-md border px-2.5 py-1 text-xs font-medium leading-relaxed break-words whitespace-normal',
            tone === 'neutral' && 'bg-card text-foreground',
            tone === 'match' && 'border-success/30 bg-success/10 text-success-foreground',
            tone === 'gap' && 'border-warning/40 bg-warning/10 text-warning-foreground',
          )}
        >
          {skill}
        </li>
      ))}
    </ul>
  )
}

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 md:p-5', className)}>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

export function AnalysisResults({ analysis }: { analysis: AiAnalysis }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 md:flex-row md:items-center md:p-5">
        <div className="flex flex-1 flex-col gap-1.5">
          <h3 className="font-medium text-foreground">{analysis.jobTitle}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{analysis.summary}</p>
          <p className="text-xs text-muted-foreground">Analysed {formatDate(analysis.analysedAt.slice(0, 10))}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Required skills">
          <SkillList skills={analysis.requiredSkills} />
        </Section>
        <Section title="Preferred skills">
          <SkillList skills={analysis.preferredSkills} />
        </Section>
        <Section title="Candidate matches">
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
            <span className="min-w-0">Skills from your declared list that this role asks for</span>
          </div>
          <SkillList skills={analysis.candidateMatches} tone="match" />
        </Section>
        <Section title="Potential gaps">
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
            <span className="min-w-0">Required skills not covered by your declared list</span>
          </div>
          <SkillList skills={analysis.potentialGaps} tone="gap" />
        </Section>
        <Section title="Likely interview topics">
          <ul className="flex flex-col gap-2.5">
            {analysis.interviewTopics.map((topic) => (
              <li key={topic} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                <MessagesSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 break-words">{topic}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Preparation recommendations">
          <ul className="flex flex-col gap-2.5">
            {analysis.preparationTips.map((rec) => (
              <li key={rec} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 break-words">{rec}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
