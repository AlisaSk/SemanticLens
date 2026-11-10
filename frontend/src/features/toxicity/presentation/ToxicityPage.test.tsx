import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { buildCsvFile } from '@/test/buildCsvFile'
import { renderWithRepository } from '@/test/renderWithDependencies'
import { buildFakeRepository } from '../testing/fixtures'
import { ToxicityPage } from './ToxicityPage'

async function openTab(name: string) {
  await userEvent.setup().click(screen.getByRole('tab', { name }))
}

describe('ToxicityPage', () => {
  it('keeps the typed comment when switching to batch analysis and back', async () => {
    renderWithRepository(<ToxicityPage />, buildFakeRepository())
    await userEvent.setup().type(screen.getByLabelText('Comment'), 'my draft comment')

    await openTab('Batch Analysis')
    await openTab('Single Comment')

    expect(screen.getByLabelText('Comment')).toHaveValue('my draft comment')
  })

  it('keeps the analysis result of a single comment', async () => {
    renderWithRepository(<ToxicityPage />, buildFakeRepository())
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Comment'), 'You are such an idiot!')
    await user.click(screen.getByRole('button', { name: 'Analyze' }))
    await screen.findByRole('region', { name: 'Analysis result' })

    await openTab('Batch Analysis')
    await openTab('Single Comment')

    expect(screen.getByRole('region', { name: 'Analysis result' })).toBeInTheDocument()
  })

  it('keeps the chosen file and the batch results', async () => {
    renderWithRepository(<ToxicityPage />, buildFakeRepository())
    const user = userEvent.setup()
    await openTab('Batch Analysis')
    await user.upload(screen.getByLabelText('CSV file'), buildCsvFile())
    await user.click(screen.getByRole('button', { name: 'Analyze' }))
    await screen.findByRole('table')

    await openTab('Single Comment')
    await openTab('Batch Analysis')

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect((screen.getByLabelText('CSV file') as HTMLInputElement).files?.[0]?.name).toBe(
      'comments.csv',
    )
  })

  it('shows only the panel of the active tab', async () => {
    renderWithRepository(<ToxicityPage />, buildFakeRepository())

    expect(screen.getByRole('tabpanel', { name: 'Single Comment' })).toBeVisible()
    await openTab('Batch Analysis')

    expect(screen.getByRole('tabpanel', { name: 'Batch Analysis' })).toBeVisible()
    expect(screen.queryByRole('tabpanel', { name: 'Single Comment' })).not.toBeInTheDocument()
  })
})

describe('ToxicityPage model selection', () => {
  it('loads the models once and offers the default one', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<ToxicityPage />, repository)

    expect(await screen.findByRole('combobox', { name: /Mock \(demo\)/ })).toHaveTextContent(
      'Mock (demo)',
    )
    expect(repository.listModels).toHaveBeenCalledTimes(1)
  })

  it('analyzes a single comment with the chosen model', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<ToxicityPage />, repository)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('combobox', { name: /Mock \(demo\)/ }))
    await user.click(screen.getByRole('option', { name: /Dummy baseline/ }))

    await user.type(screen.getByLabelText('Comment'), 'hello')
    await user.click(screen.getByRole('button', { name: 'Analyze' }))

    expect(repository.analyzeComment).toHaveBeenCalledWith('hello', 'dummy')
  })

  it('keeps the chosen model when switching between single and batch analysis', async () => {
    const repository = buildFakeRepository()
    renderWithRepository(<ToxicityPage />, repository)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('combobox', { name: /Mock \(demo\)/ }))
    await user.click(screen.getByRole('option', { name: /Dummy baseline/ }))

    await openTab('Batch Analysis')

    expect(screen.getByRole('combobox')).toHaveTextContent('Dummy baseline')
    await user.upload(screen.getByLabelText('CSV file'), buildCsvFile())
    await user.click(screen.getByRole('button', { name: 'Analyze' }))
    expect(repository.analyzeBatch).toHaveBeenCalledWith(expect.any(File), 'dummy')

    await openTab('Single Comment')
    expect(screen.getByRole('combobox')).toHaveTextContent('Dummy baseline')
  })

  it('still analyzes with the server default when the models cannot be loaded', async () => {
    const repository = buildFakeRepository()
    repository.listModels.mockRejectedValue(new Error('offline'))
    renderWithRepository(<ToxicityPage />, repository)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Comment'), 'hello')
    await user.click(screen.getByRole('button', { name: 'Analyze' }))

    expect(repository.analyzeComment).toHaveBeenCalledWith('hello', undefined)
    expect(await screen.findByRole('combobox', { name: /Default model/ })).toBeDisabled()
  })
})
