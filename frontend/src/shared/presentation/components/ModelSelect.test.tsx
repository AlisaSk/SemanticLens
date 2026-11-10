import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildModelCatalog } from '@/test/buildModelCatalog'
import { ModelSelect } from './ModelSelect'

const options = buildModelCatalog().models

function renderSelect(props: Partial<Parameters<typeof ModelSelect>[0]> = {}) {
  const onChange = vi.fn()
  render(<ModelSelect options={options} value="mock" onChange={onChange} {...props} />)
  return { onChange, user: userEvent.setup() }
}

describe('ModelSelect', () => {
  it('shows the selected model on the button', () => {
    renderSelect()

    const button = screen.getByRole('combobox')
    expect(button).toHaveTextContent('Model')
    expect(button).toHaveTextContent('Mock (demo)')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('lists every model and marks planned ones as coming soon', async () => {
    const { user } = renderSelect()

    await user.click(screen.getByRole('combobox'))

    const items = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveAttribute('aria-selected', 'true')
    expect(items[1]).toHaveAttribute('aria-selected', 'false')
    expect(items[2]).toHaveAttribute('aria-disabled', 'true')
    expect(within(items[2]!).getByText('Coming soon')).toBeInTheDocument()
    expect(within(items[0]!).queryByText('Coming soon')).not.toBeInTheDocument()
    expect(items[1]).toHaveTextContent('Baseline')
  })

  it('selects an available model and closes the list', async () => {
    const { onChange, user } = renderSelect()
    await user.click(screen.getByRole('combobox'))

    await user.click(screen.getByRole('option', { name: /Dummy baseline/ }))

    expect(onChange).toHaveBeenCalledWith('dummy')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('does not let the user choose a coming soon model', async () => {
    const { onChange, user } = renderSelect()
    await user.click(screen.getByRole('combobox'))

    await user.click(screen.getByRole('option', { name: /DistilBERT/ }))

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('works with the keyboard and skips coming soon models', async () => {
    const { onChange, user } = renderSelect()
    await user.tab()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{Enter}')

    expect(onChange).toHaveBeenCalledWith('dummy')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('exposes the highlighted option to assistive technology', async () => {
    const { user } = renderSelect()
    await user.tab()

    await user.keyboard('{ArrowDown}{ArrowDown}')

    const highlighted = screen.getByRole('option', { name: /Dummy baseline/ })
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', highlighted.id)
  })

  it('closes on Escape without changing the model', async () => {
    const { onChange, user } = renderSelect()
    await user.tab()
    await user.keyboard('{ArrowDown}')

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes when the user clicks outside', async () => {
    const { user } = renderSelect()
    await user.click(screen.getByRole('combobox'))

    await user.click(document.body)

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('shows progress and cannot be opened while models are loading', () => {
    renderSelect({ options: [], value: undefined, isLoading: true })

    const button = screen.getByRole('combobox')
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Loading models…')
  })

  it('falls back to the default model when there is nothing to choose from', () => {
    renderSelect({ options: [], value: undefined })

    const button = screen.getByRole('combobox')
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Default model')
  })
})
