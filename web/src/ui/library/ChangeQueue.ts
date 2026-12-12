import { applyChange } from '@mitai/domain'
import type { EntryChange, LibraryItem } from '@mitai/domain'

interface TitleQueue {
  /** What the API last said, to go back to if a change fails. */
  confirmed: LibraryItem
  waiting: number
  last: Promise<unknown>
}

/**
 * Shows a change right away and sends it afterwards. The rules are shared with the API, so
 * the site already knows what the answer will be.
 *
 * Changes to one title are sent one at a time, in order. Otherwise two quick taps on +1
 * could arrive swapped, or the answer to the first could briefly undo the second.
 */
export class ChangeQueue {
  readonly #send: (titleId: string, change: EntryChange) => Promise<LibraryItem>
  readonly #show: (item: LibraryItem) => void
  readonly #titles = new Map<string, TitleQueue>()

  constructor(
    send: (titleId: string, change: EntryChange) => Promise<LibraryItem>,
    show: (item: LibraryItem) => void,
  ) {
    this.#send = send
    this.#show = show
  }

  /** `shown` is the item as the user sees it now. Rejects if the change wasn't saved. */
  async push(shown: LibraryItem, change: EntryChange, now: Date): Promise<void> {
    // Throws when the rules don't allow it, before anything is shown or sent.
    const entry = applyChange(shown.entry, shown.title, change, now)

    const titleId = shown.title.id
    const queue = this.#titles.get(titleId) ?? {
      confirmed: shown,
      waiting: 0,
      last: Promise.resolve(),
    }
    this.#titles.set(titleId, queue)
    queue.waiting++
    this.#show({ ...shown, entry })

    const sent = queue.last.then(() => this.#send(titleId, change))
    // One failure mustn't stop the changes behind it.
    queue.last = sent.catch(() => {})
    try {
      queue.confirmed = await sent
    } finally {
      queue.waiting--
      // Only the last answer is shown: the ones before it are already out of date.
      if (queue.waiting === 0) {
        this.#titles.delete(titleId)
        this.#show(queue.confirmed)
      }
    }
  }
}
