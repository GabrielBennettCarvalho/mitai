import type { Status } from './types.ts'

// A record, so adding a status to the type without adding it here is a compile error.
const ALL: Record<Status, true> = { planned: true, watching: true, completed: true, dropped: true }

/** For checking input that comes from outside, like a request. */
export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && Object.hasOwn(ALL, value)
}
