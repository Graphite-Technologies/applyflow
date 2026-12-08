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
            'inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-medium',
            tone === 'neutral' && 'bg-card text-foreground',
            tone === 'match' && 'border-success/30 bg-success/10 text-success',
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
    <section className={cn('flex flex-col gap-3 rounded-xl border bg-card p-4 md:p-5', className)}>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      {children}
    </section>
  )
}

export function AnalysisResults({ analysis, showSampleLabel = true }: { analysis: AiAnalysis; showSampleLabel?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 md:flex-row md:items-center md:p-5">
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium text-foreground">{analysis.jobTitle}</h3>
            {showSampleLabel && (
              <span className="inline-flex h-5 items-center rounded-full bg-accent px-2 text-[11px] font-medium text-accent-foreground">
                Sample data
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{analysis.summary}</p>
          <p className="text-xs text-muted-foreground">Analysed {formatDate(analysis.analysedAt.slice(0, 10))}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5 md:w-44">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Match score</span>
            <span className="text-2xl font-semibold tabular-nums text-foreground">{analysis.matchScore}%</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={analysis.matchScore}
            aria-label="Match score"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${analysis.matchScore}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Required skills">
          <SkillList skills={analysis.requiredSkills} />
        </Section>
        <Section title="Preferred skills">
          <SkillList skills={analysis.preferredSkills} />
        </Section>
        <Section title="Matching declared skills">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
            Skills from your profile that this role asks for
          </div>
          <SkillList skills={analysis.matchingSkills} tone="match" />
        </Section>
        <Section title="Potential skill gaps">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CircleAlert className="size-3.5 text-warning" aria-hidden="true" />
            Required skills you haven&apos;t declared
          </div>
          <SkillList skills={analysis.skillGaps} tone="gap" />
        </Section>
        <Section title="Likely interview topics">
          <ul className="flex flex-col gap-2.5">
            {analysis.interviewTopics.map((topic) => (
              <li key={topic} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                <MessagesSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {topic}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Preparation recommendations">
          <ul className="flex flex-col gap-2.5">
            {analysis.recommendations.map((rec) => (
              <li key={rec} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                {rec}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
