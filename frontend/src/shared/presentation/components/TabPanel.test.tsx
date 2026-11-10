import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabPanel } from './TabPanel'

describe('TabPanel', () => {
  it('shows its content when active', () => {
    render(
      <TabPanel label="First" isActive>
        <p>content</p>
      </TabPanel>,
    )

    expect(screen.getByRole('tabpanel', { name: 'First' })).toBeVisible()
  })

  it('stays in the document but hidden when inactive', () => {
    render(
      <TabPanel label="First" isActive={false}>
        <p>content</p>
      </TabPanel>,
    )

    expect(screen.getByText('content')).toBeInTheDocument()
    expect(screen.getByText('content')).not.toBeVisible()
  })

  it('has the class that fades its content in when it appears', () => {
    render(
      <TabPanel label="First" isActive>
        <p>content</p>
      </TabPanel>,
    )

    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveClass('tab-panel')
  })
})
