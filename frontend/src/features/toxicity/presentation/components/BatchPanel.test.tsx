import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { downloadTextFile } from '@/shared/presentation/lib/downloadTextFile'
import { buildModelSelection } from '@/test/buildModelSelection'
import { renderWithRepository } from '@/test/renderWithDependencies'
import {
  buildBatch,
  buildBatchRow,
  buildCsvFile,
  buildFakeRepository,
  buildScores,
} from '../../testing/fixtures'
import { BatchPanel } from './BatchPanel'

vi.mock('@/shared/presentation/lib/downloadTextFile', () => ({ downloadTextFile: vi.fn() }))

async function uploadAndAnalyze(file = buildCsvFile()) {
  const user = userEvent.setup()
  await user.upload(screen.getByLabelText('CSV file'), file)
  await user.click(screen.getByRole('button', { name: 'Analyze' }))
  return user
}

describe('BatchPanel', () => {
  beforeEach(() => {
    vi.mocked(downloadTextFile).mockClear()
  })

  it('explains the CSV format and the comment limit', () => {
    renderWithRepository(<BatchPanel />, buildFakeRepository())

    expect(screen.getByText(/comment_text/)).toBeInTheDocument()
    expect(screen.getByText(/1,000 comments/)).toBeInTheDocument()
  })

  it('shows a summary and one table row per comment', async () => {
    const repository = buildFakeRepository()
    repository.analyzeBatch.mockResolvedValue(
      buildBatch([
        buildBatchRow({ row: 1, text: 'rude one' }),
        buildBatchRow({
          row: 2,
          text: 'kind one',
          isToxic: false,
          overallScore: 0.02,
          scores: buildScores(),
        }),
      ]),
    )
    renderWithRepository(<BatchPanel />, repository)

    await uploadAndAnalyze()

    expect(await screen.findByText(/1 of 2 comments/)).toBeInTheDocument()
    const table = screen.getByRole('table')
    expect(within(table).getByText('rude one')).toBeInTheDocument()
    expect(within(table).getByText('kind one')).toBeInTheDocument()
    expect(within(table).getAllByRole('row')).toHaveLength(3)
  })

  it('downloads the results as a CSV file', async () => {
    renderWithRepository(<BatchPanel />, buildFakeRepository())

    const user = await uploadAndAnalyze()
    await user.click(await screen.findByRole('button', { name: 'Download CSV' }))

    expect(downloadTextFile).toHaveBeenCalledTimes(1)
    const [fileName, content] = vi.mocked(downloadTextFile).mock.calls[0] ?? []
    expect(fileName).toMatch(/\.csv$/)
    expect(content).toContain('comment_text,toxic')
    expect(content).toContain('You are such an idiot!')
  })

  it('asks the user to choose a file first', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<BatchPanel />, repository)

    await userEvent.setup().click(screen.getByRole('button', { name: 'Analyze' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('choose a CSV file')
    expect(repository.analyzeBatch).not.toHaveBeenCalled()
  })

  it('shows what to fix when the backend rejects the file', async () => {
    const repository = buildFakeRepository()
    repository.analyzeBatch.mockRejectedValue(
      new AppError(ErrorCode.MissingColumn, "The file must have a 'comment_text' column."),
    )
    renderWithRepository(<BatchPanel />, repository)

    await uploadAndAnalyze()

    expect(await screen.findByRole('alert')).toHaveTextContent("must have a 'comment_text' column")
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows progress while the file is analyzed', async () => {
    const repository = buildFakeRepository()
    repository.analyzeBatch.mockReturnValue(new Promise(() => {}))
    renderWithRepository(<BatchPanel />, repository)

    await uploadAndAnalyze()

    expect(await screen.findByRole('status')).toHaveTextContent('Analyzing')
  })
})

describe('BatchPanel model selection', () => {
  it('analyzes the file with the selected model', async () => {
    const repository = buildFakeRepository()
    const modelSelection = buildModelSelection({ selectedModel: 'dummy' })
    renderWithRepository(<BatchPanel modelSelection={modelSelection} />, repository)
    const file = buildCsvFile()

    const user = userEvent.setup()
    await user.upload(screen.getByLabelText('CSV file'), file)
    await user.click(screen.getByRole('button', { name: 'Analyze' }))

    expect(repository.analyzeBatch).toHaveBeenCalledWith(file, 'dummy')
  })

  it('shows the dropdown next to the Analyze button', () => {
    renderWithRepository(
      <BatchPanel modelSelection={buildModelSelection()} />,
      buildFakeRepository(),
    )

    expect(screen.getByRole('combobox')).toHaveTextContent('Mock (demo)')
  })
})
