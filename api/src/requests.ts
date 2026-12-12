import { isStatus } from '@mitai/domain'
import type { EntryChange, TmdbRef } from '@mitai/domain'
import { HTTPException } from 'hono/http-exception'

// Request bodies come from outside, so nothing about them is taken for granted. These check
// the shape; whether a change makes sense is up to the rules in the domain.

const MAX_POSTGRES_INTEGER = 2_147_483_647
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID.test(value)
}

export function parseTmdbRef(body: unknown): TmdbRef {
  if (isObject(body)) {
    const { type, id } = body
    if ((type === 'tv' || type === 'movie') && isPostgresInteger(id) && id > 0) return { type, id }
  }
  throw new HTTPException(400, { message: 'Send a type ("tv" or "movie") and a TMDB id.' })
}

export function parseEntryChange(body: unknown): EntryChange {
  if (isObject(body)) {
    const { status, progress, startedAt, finishedAt } = body
    // Exactly one kind of change per request, so there's no question of which goes first.
    switch (Object.keys(body).sort().join()) {
      case 'status':
        if (isStatus(status)) return { status }
        break
      case 'progress':
        if (isPostgresInteger(progress)) return { progress }
        break
      case 'finishedAt,startedAt':
        if (isStringOrNull(startedAt) && isStringOrNull(finishedAt)) return { startedAt, finishedAt }
        break
    }
  }
  throw new HTTPException(400, {
    message: 'Send one change: a status, a progress, or both startedAt and finishedAt.',
  })
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPostgresInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && Math.abs(value) <= MAX_POSTGRES_INTEGER
}

function isStringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}
