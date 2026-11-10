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

  it('tells the sliding indicator how many tabs there are and which one is active', () => {
    render(<Tabs tabs={tabs} activeTab="second" onChange={() => {}} />)

    const tablist = screen.getByRole('tablist')
    expect(tablist.style.getPropertyValue('--tab-count')).toBe('2')
    expect(tablist.style.getPropertyValue('--active-index')).toBe('1')
  })

  it('moves the indicator when another tab becomes active', () => {
    const { rerender } = render(<Tabs tabs={tabs} activeTab="first" onChange={() => {}} />)

    rerender(<Tabs tabs={tabs} activeTab="second" onChange={() => {}} />)

    expect(screen.getByRole('tablist').style.getPropertyValue('--active-index')).toBe('1')
  })

  it('renders one decorative indicator that assistive technology ignores', () => {
    const { container } = render(<Tabs tabs={tabs} activeTab="first" onChange={() => {}} />)

    const indicators = container.querySelectorAll('.tabs-indicator')
    expect(indicators).toHaveLength(1)
    expect(indicators[0]).toHaveAttribute('aria-hidden', 'true')
  })

  it('does not count the indicator as a tab', () => {
    render(<Tabs tabs={tabs} activeTab="first" onChange={() => {}} />)

    expect(screen.getAllByRole('tab')).toHaveLength(2)
  })
})
