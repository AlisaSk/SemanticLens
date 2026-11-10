import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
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
})
