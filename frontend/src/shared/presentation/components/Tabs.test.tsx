import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from './Tabs'

const tabs = [
  { id: 'first', label: 'First' },
  { id: 'second', label: 'Second' },
]

describe('Tabs', () => {
  it('marks the active tab as selected', () => {
    render(<Tabs tabs={tabs} activeTab="second" onChange={() => {}} />)

    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'false')
  })

  it('reports the clicked tab', async () => {
    const onChange = vi.fn()
    render(<Tabs tabs={tabs} activeTab="first" onChange={onChange} />)

    await userEvent.setup().click(screen.getByRole('tab', { name: 'Second' }))

    expect(onChange).toHaveBeenCalledWith('second')
  })
})
