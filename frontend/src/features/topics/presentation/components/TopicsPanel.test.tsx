import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppError } from '@/core/errors/AppError'
import { ErrorCode } from '@/core/errors/ErrorCode'
import { buildCsvFile } from '@/test/buildCsvFile'
import { renderWithRepositories } from '@/test/renderWithDependencies'
import { buildFakeTopicsRepository } from '../../testing/fixtures'
import { TopicsPanel } from './TopicsPanel'

async function uploadAndDiscover(fileName = 'example_comments.csv') {
  const user = userEvent.setup()
  await user.upload(screen.getByLabelText('CSV file'), buildCsvFile('comment_text\na', fileName))
  await user.click(screen.getByRole('button', { name: 'Discover topics' }))
  return user
}

function renderPanel(repository = buildFakeTopicsRepository()) {
  renderWithRepositories(<TopicsPanel />, { topics: repository })
  return repository
}

describe('TopicsPanel', () => {
  it('explains the CSV format and the comment limit', () => {
    renderPanel()

    expect(screen.getByText(/comment_text/)).toBeInTheDocument()
    expect(screen.getByText(/1,000 comments/)).toBeInTheDocument()
  })

  it('summarizes the file, the number of comments and the number of topics', async () => {
    renderPanel()

    await uploadAndDiscover()

    expect(await screen.findByText('example_comments.csv')).toBeInTheDocument()
    expect(screen.getByText('8 comments')).toBeInTheDocument()
    expect(screen.getByText('4 topics found')).toBeInTheDocument()
  })

  it('draws every comment as a point on the topic map', async () => {
    renderPanel()

    await uploadAndDiscover()

    const map = await screen.findByRole('group', { name: 'Topic map' })
    expect(within(map).getAllByTestId(/^map-point-/)).toHaveLength(8)
  })

  it('lists every topic with its share of comments and keywords', async () => {
    renderPanel()

    await uploadAndDiscover()

    const videoTopic = await screen.findByRole('button', { name: /Video Quality/ })
    expect(videoTopic).toHaveTextContent('38%')
    expect(videoTopic).toHaveTextContent('camera, sound, editing')
    expect(screen.getByRole('button', { name: /Price Discussion/ })).toHaveTextContent('25%')
    expect(screen.getAllByRole('button', { name: /%/ })).toHaveLength(4)
  })

  it('asks the user to select a topic before showing comments', async () => {
    renderPanel()

    await uploadAndDiscover()

    const comments = await screen.findByRole('region', { name: 'Topic comments' })
    expect(comments).toHaveTextContent('Select a topic or a point')
    expect(within(comments).queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('shows only the comments of the selected topic', async () => {
    renderPanel()
    const user = await uploadAndDiscover()

    await user.click(await screen.findByRole('button', { name: /Price Discussion/ }))

    const comments = screen.getByRole('region', { name: 'Topic comments' })
    expect(within(comments).getByRole('heading')).toHaveTextContent('Comments in Price Discussion')
    const items = within(comments).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Too expensive'),
      expect.stringContaining('Worth the money'),
    ])
    expect(screen.getByRole('button', { name: /Price Discussion/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('selects the topic of a clicked point and highlights that comment', async () => {
    renderPanel()
    const user = await uploadAndDiscover()

    await user.click(await screen.findByTestId('map-point-5'))

    const comments = screen.getByRole('region', { name: 'Topic comments' })
    expect(within(comments).getByRole('heading')).toHaveTextContent('Comments in Video Quality')
    const highlighted = within(comments).getAllByRole('listitem', { current: true })
    expect(highlighted).toHaveLength(1)
    expect(highlighted[0]).toHaveTextContent('Clean audio')
  })

  it('clears the selection when the selected topic is clicked again', async () => {
    renderPanel()
    const user = await uploadAndDiscover()
    const topic = await screen.findByRole('button', { name: /Video Quality/ })

    await user.click(topic)
    await user.click(topic)

    expect(screen.getByRole('region', { name: 'Topic comments' })).toHaveTextContent(
      'Select a topic or a point',
    )
  })

  it('asks the user to choose a file first', async () => {
    const repository = renderPanel()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Discover topics' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('choose a CSV file')
    expect(repository.discoverTopics).not.toHaveBeenCalled()
  })

  it('shows what to fix when the backend rejects the file', async () => {
    const repository = buildFakeTopicsRepository()
    repository.discoverTopics.mockRejectedValue(
      new AppError(ErrorCode.NoUsableTopics, 'We could not find clear topics in these comments.'),
    )
    renderPanel(repository)

    await uploadAndDiscover()

    expect(await screen.findByRole('alert')).toHaveTextContent('could not find clear topics')
    expect(screen.queryByRole('group', { name: 'Topic map' })).not.toBeInTheDocument()
  })

  it('shows progress while the topics are being discovered', async () => {
    const repository = buildFakeTopicsRepository()
    repository.discoverTopics.mockReturnValue(new Promise(() => {}))
    renderPanel(repository)

    await uploadAndDiscover()

    expect(await screen.findByRole('status')).toHaveTextContent('Discovering')
  })
})
