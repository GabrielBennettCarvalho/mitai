import { applyChange, newEntry, RuleError } from '@mitai/domain'
import type { EntryChange, LibraryItem, Title } from '@mitai/domain'
import { beforeEach, describe, expect, it } from 'vitest'
import { ChangeQueue } from './ChangeQueue.ts'

const NOW = new Date('2026-12-12T12:00:00.000Z')

const title: Title = {
  id: 't1',
  name: 'Frieren',
  originalName: null,
  otherNames: [],
  mediaType: 'anime',
  posterUrl: null,
  seasons: [{ number: 1, name: 'Season 1', episodes: 38 }],
  ended: false,
  tmdb: null,
}

let onScreen: LibraryItem
let onServer: LibraryItem
/** Every progress shown, in order. */
let shown: number[]
/** Requests that arrived and are waiting for an answer. */
let requests: { answer: () => void; fail: () => void }[]
let queue: ChangeQueue

beforeEach(() => {
  onScreen = onServer = { title, entry: newEntry('u1', 't1', NOW) }
  shown = []
  requests = []
  const send = (_titleId: string, change: EntryChange) =>
    new Promise<LibraryItem>((resolve, reject) => {
      requests.push({
        answer: () => {
          onServer = { title, entry: applyChange(onServer.entry, title, change, NOW) }
          resolve(onServer)
        },
        fail: () => reject(new Error('Offline')),
      })
    })
  queue = new ChangeQueue(send, (item) => {
    onScreen = item
    shown.push(item.entry.progress)
  })
})

const watchNext = () => queue.push(onScreen, { progress: onScreen.entry.progress + 1 }, NOW)
const settle = () => new Promise((resolve) => setTimeout(resolve))

describe('ChangeQueue', () => {
  it('shows the change before the API answers', async () => {
    const saved = watchNext()
    expect(shown).toEqual([1])
    await settle()
    requests[0]?.answer()
    await saved
    expect(onScreen).toEqual(onServer)
  })

  it('counts every quick tap, sends them in order and never jumps back', async () => {
    const all = Promise.all([watchNext(), watchNext(), watchNext()])
    expect(shown).toEqual([1, 2, 3])
    for (let sent = 1; sent <= 3; sent++) {
      await settle()
      expect(requests).toHaveLength(sent)
      requests[sent - 1]?.answer()
    }
    await all
    expect(shown).toEqual([1, 2, 3, 3])
    expect(onServer.entry.progress).toBe(3)
  })

  it('goes back to what was saved when a change fails', async () => {
    const first = watchNext()
    const second = watchNext()
    await settle()
    requests[0]?.answer()
    await first
    await settle()
    requests[1]?.fail()
    await expect(second).rejects.toThrow('Offline')
    expect(onScreen.entry.progress).toBe(1)
  })

  it('still sends the changes behind one that failed', async () => {
    const first = watchNext()
    const second = watchNext()
    await settle()
    requests[0]?.fail()
    await expect(first).rejects.toThrow('Offline')
    await settle()
    requests[1]?.answer()
    await second
    expect(onScreen.entry.progress).toBe(2)
  })

  it('shows and sends nothing when the rules refuse the change', async () => {
    await expect(queue.push(onScreen, { progress: 39 }, NOW)).rejects.toThrow(RuleError)
    await settle()
    expect(shown).toEqual([])
    expect(requests).toEqual([])
  })
})
