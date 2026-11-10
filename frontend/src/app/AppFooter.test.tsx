import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppFooter } from './AppFooter'

describe('AppFooter', () => {
  it('shows the copyright sign, the year, the team and the project', () => {
    render(<AppFooter year={2026} />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026 Enjoyers · SemanticLens')
  })

  it('uses the current year by default', () => {
    render(<AppFooter />)

    const currentYear = new Date().getFullYear()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${currentYear} Enjoyers`)
  })
})
