import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { buildCsvFile } from '@/test/buildCsvFile'
import { renderWithRepositories } from '@/test/renderWithDependencies'
import { App } from './App'

describe('App', () => {
  it('opens toxicity detection first', () => {
    renderWithRepositories(<App />)

    expect(screen.getByRole('heading', { name: 'SemanticLens' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Toxicity Detection' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tab', { name: 'Single Comment' })).toBeInTheDocument()
  })

  it('shows the team copyright in the footer', () => {
    renderWithRepositories(<App />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent(/© \d{4} Enjoyers · SemanticLens/)
  })

  it('switches to topic discovery', async () => {
    renderWithRepositories(<App />)

    await userEvent.setup().click(screen.getByRole('tab', { name: 'Topic Discovery' }))

    expect(screen.getByRole('button', { name: 'Discover topics' })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Single Comment' })).not.toBeInTheDocument()
  })

  it('keeps the typed comment when switching between sections', async () => {
    renderWithRepositories(<App />)
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Comment'), 'draft that must survive')

    await user.click(screen.getByRole('tab', { name: 'Topic Discovery' }))
    await user.click(screen.getByRole('tab', { name: 'Toxicity Detection' }))

    expect(screen.getByLabelText('Comment')).toHaveValue('draft that must survive')
  })

  it('keeps the discovered topics when switching between sections', async () => {
    renderWithRepositories(<App />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('tab', { name: 'Topic Discovery' }))
    const topics = within(screen.getByRole('tabpanel', { name: 'Topic Discovery' }))
    await user.upload(topics.getByLabelText('CSV file'), buildCsvFile())
    await user.click(topics.getByRole('button', { name: 'Discover topics' }))
    await screen.findByRole('group', { name: 'Topic map' })

    await user.click(screen.getByRole('tab', { name: 'Toxicity Detection' }))
    await user.click(screen.getByRole('tab', { name: 'Topic Discovery' }))

    expect(screen.getByRole('group', { name: 'Topic map' })).toBeInTheDocument()
  })

  it('keeps the chosen models when switching between sections', async () => {
    renderWithRepositories(<App />)
    const user = userEvent.setup()

    const toxicity = within(screen.getByRole('tabpanel', { name: 'Toxicity Detection' }))
    await user.click(await toxicity.findByRole('combobox', { name: /Mock \(demo\)/ }))
    await user.click(screen.getByRole('option', { name: /Dummy baseline/ }))

    await user.click(screen.getByRole('tab', { name: 'Topic Discovery' }))
    const topics = within(screen.getByRole('tabpanel', { name: 'Topic Discovery' }))
    await user.click(await topics.findByRole('combobox', { name: /Mock \(demo\)/ }))
    await user.click(screen.getByRole('option', { name: /Dummy baseline/ }))

    await user.click(screen.getByRole('tab', { name: 'Toxicity Detection' }))
    expect(
      within(screen.getByRole('tabpanel', { name: 'Toxicity Detection' })).getByRole('combobox'),
    ).toHaveTextContent('Dummy baseline')
    await user.click(screen.getByRole('tab', { name: 'Topic Discovery' }))
    expect(
      within(screen.getByRole('tabpanel', { name: 'Topic Discovery' })).getByRole('combobox'),
    ).toHaveTextContent('Dummy baseline')
  })
})
