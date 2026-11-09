import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { renderWithRepository } from '@/test/renderWithDependencies'
import { buildCommentResult, buildFakeRepository } from '../../testing/fixtures'
import { SingleCommentPanel } from './SingleCommentPanel'

async function typeAndAnalyze(text: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Comment'), text)
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  return user
}

describe('SingleCommentPanel', () => {
  it('shows the verdict, overall score and all six category scores', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<SingleCommentPanel />, repository)

    await typeAndAnalyze('You are such an idiot!')

    const result = await screen.findByRole('region', { name: 'Analysis result' })
    expect(within(result).getByTestId('overall-score')).toHaveTextContent('96%')
    expect(within(result).getByTestId('verdict')).toHaveTextContent(/^Toxic$/)
    expect(within(result).getAllByRole('meter')).toHaveLength(6)
    expect(within(result).getByRole('meter', { name: 'Insult' })).toHaveAttribute(
      'aria-valuenow',
      '91',
    )
    expect(repository.analyzeComment).toHaveBeenCalledWith('You are such an idiot!', undefined)
  })

  it('labels non-toxic comments as clean', async () => {
    const repository = buildFakeRepository()
    repository.analyzeComment.mockResolvedValue(
      buildCommentResult({ analysis: { ...buildCommentResult().analysis, isToxic: false } }),
    )
    renderWithRepository(<SingleCommentPanel />, repository)

    await typeAndAnalyze('Nice video')

    expect(await screen.findByTestId('verdict')).toHaveTextContent(/^Not toxic$/)
  })

  it('asks for text when the field is empty', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<SingleCommentPanel />, repository)

    await userEvent.setup().click(screen.getByRole('button', { name: 'Analyze' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter some text')
    expect(repository.analyzeComment).not.toHaveBeenCalled()
  })

  it('shows progress while the analysis is running', async () => {
    const repository = buildFakeRepository()
    repository.analyzeComment.mockReturnValue(new Promise(() => {}))
    renderWithRepository(<SingleCommentPanel />, repository)

    await typeAndAnalyze('hello')

    expect(await screen.findByRole('status')).toHaveTextContent('Analyzing')
    expect(screen.getByRole('button', { name: /Analyzing/ })).toBeDisabled()
  })

  it('shows the error and lets the user try again', async () => {
    const repository = buildFakeRepository()
    repository.analyzeComment.mockRejectedValueOnce(
      new AppError(ErrorCode.AnalysisFailed, 'The analysis failed. Please try again.'),
    )
    renderWithRepository(<SingleCommentPanel />, repository)

    const user = await typeAndAnalyze('hello')
    expect(await screen.findByRole('alert')).toHaveTextContent('The analysis failed')

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('region', { name: 'Analysis result' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
