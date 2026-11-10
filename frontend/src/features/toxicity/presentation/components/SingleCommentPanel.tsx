import { useState, type FormEvent } from 'react'
import { useDependencies } from '@/app/dependencies'
import { ErrorMessage } from '@/shared/presentation/components/ErrorMessage'
import { ModelPicker } from '@/shared/presentation/components/ModelPicker'
import type { ModelSelection } from '@/shared/presentation/hooks/useModelSelection'
import { AsyncStatus, useAsyncAction } from '@/shared/presentation/hooks/useAsyncAction'
import { formatPercent } from '@/shared/presentation/lib/formatPercent'
import type { CommentAnalysisResult } from '../../domain/entities/CommentAnalysis'
import { ScoreMeters } from './ScoreMeters'
import { Verdict } from './Verdict'

function AnalysisResult({ result }: { result: CommentAnalysisResult }) {
  const { analysis } = result
  return (
    <section aria-label="Analysis result" className="result-card">
      <header className="result-header">
        <h3>Analysis result</h3>
        <Verdict isToxic={analysis.isToxic} />
      </header>
      <p className="overall">
        Toxicity score{' '}
        <strong data-testid="overall-score">{formatPercent(analysis.overallScore)}</strong>
      </p>
      <ScoreMeters scores={analysis.scores} />
    </section>
  )
}

export function SingleCommentPanel({ modelSelection }: { modelSelection?: ModelSelection }) {
  const { toxicity } = useDependencies()
  const [text, setText] = useState('')
  const analysis = useAsyncAction((value: string) =>
    toxicity.analyzeComment.execute(value, modelSelection?.selectedModel),
  )

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    void analysis.run(text)
  }

  return (
    <form onSubmit={handleSubmit} className="panel">
      <label htmlFor="comment-input">Comment</label>
      <textarea
        id="comment-input"
        rows={4}
        value={text}
        placeholder="Type or paste a comment to check"
        onChange={(event) => setText(event.target.value)}
      />
      <div className="form-actions">
        {modelSelection && <ModelPicker selection={modelSelection} />}
        <button type="submit" className="button" disabled={analysis.isLoading}>
          {analysis.isLoading ? 'Analyzing…' : 'Analyze'}
        </button>
      </div>
      {analysis.isLoading && <p role="status">Analyzing…</p>}
      {analysis.status === AsyncStatus.Failure && analysis.error && (
        <ErrorMessage error={analysis.error} onRetry={() => void analysis.run(text)} />
      )}
      {analysis.data && <AnalysisResult result={analysis.data} />}
    </form>
  )
}
