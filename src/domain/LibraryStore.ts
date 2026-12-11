import type { Entry } from './types'

/**
 * Where the library is saved. localStorage for now; a backend later.
 * Async even though localStorage is sync, so a network-backed store fits the same interface.
 */
export interface LibraryStore {
  load(): Promise<Entry[]>
  save(entries: readonly Entry[]): Promise<void>
}
