import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { buildCsvFile } from '@/test/buildCsvFile'
import { CsvUploadForm } from './CsvUploadForm'

function renderForm(onFileChange = vi.fn()) {
  render(
    <CsvUploadForm
      submitLabel="Go"
      loadingLabel="Going…"
      isLoading={false}
      onFileChange={onFileChange}
      onSubmit={() => {}}
    />,
  )
  return onFileChange
}

describe('CsvUploadForm file picker', () => {
  it('shows an English choose button and an empty state', () => {
    renderForm()

    expect(screen.getByText('Choose file')).toBeInTheDocument()
    expect(screen.getByText('No file selected')).toBeInTheDocument()
  })

  it('keeps the file input reachable by its label and limited to CSV files', () => {
    renderForm()

    const input = screen.getByLabelText('CSV file')
    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAttribute('accept', '.csv,text/csv')
  })

  it('opens the file dialog from the styled button', async () => {
    renderForm()
    const onInputClick = vi.fn()
    screen.getByLabelText('CSV file').addEventListener('click', onInputClick)

    await userEvent.setup().click(screen.getByText('Choose file'))

    expect(onInputClick).toHaveBeenCalled()
  })

  it('shows the name and size of the selected file and offers to change it', async () => {
    renderForm()

    await userEvent
      .setup()
      .upload(screen.getByLabelText('CSV file'), buildCsvFile('a'.repeat(2048), 'comments.csv'))

    expect(screen.getByText('comments.csv')).toBeInTheDocument()
    expect(screen.getByText('2.0 KB')).toBeInTheDocument()
    expect(screen.getByText('Change file')).toBeInTheDocument()
    expect(screen.queryByText('No file selected')).not.toBeInTheDocument()
  })

  it('reports the selected file', async () => {
    const onFileChange = renderForm()
    const file = buildCsvFile()

    await userEvent.setup().upload(screen.getByLabelText('CSV file'), file)

    expect(onFileChange).toHaveBeenCalledWith(file)
  })

  it('goes back to the empty state when the selection is cleared', async () => {
    const onFileChange = renderForm()
    const input = screen.getByLabelText('CSV file')
    await userEvent.setup().upload(input, buildCsvFile())

    fireEvent.change(input, { target: { files: [] } })

    expect(onFileChange).toHaveBeenLastCalledWith(null)
    expect(screen.getByText('No file selected')).toBeInTheDocument()
  })
})
