import { Suspense } from 'react'
import type { Metadata } from 'next'
import { AiAnalysisView } from '@/components/ai-analysis/ai-analysis-view'

export const metadata: Metadata = { title: 'AI Job Analyser' }

export default function AiAnalysisPage() {
  return (
    <Suspense>
      <AiAnalysisView />
    </Suspense>
  )
}
