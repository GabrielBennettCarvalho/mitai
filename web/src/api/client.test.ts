import { afterEach, describe, expect, it, vi } from 'vitest'
import { addToLibrary, ApiError, removeFromLibrary, searchTitles } from './client.ts'

function answerWith(response: Response) {
  const fetchFn = vi.fn<typeof fetch>(async () => response)
  vi.stubGlobal('fetch', fetchFn)
  return fetchFn
}

afterEach(() => vi.unstubAllGlobals())

describe('the API client', () => {
  it('encodes the search', async () => {
    const fetchFn = answerWith(Response.json([]))
    expect(await searchTitles('tom & jerry 進撃')).toEqual([])
    const url = new URL(String(fetchFn.mock.calls[0]?.[0]), 'http://localhost')
    expect(url.pathname).toBe('/api/search')
    expect(url.searchParams.get('q')).toBe('tom & jerry 進撃')
  })

  it('sends only the TMDB type and id when adding', async () => {
    const fetchFn = answerWith(Response.json({}))
    await addToLibrary({ type: 'tv', id: 1429, name: 'Not needed' } as { type: 'tv'; id: number })
    expect(fetchFn.mock.calls[0]?.[1]?.body).toBe('{"type":"tv","id":1429}')
  })

  it('accepts an empty answer', async () => {
    answerWith(new Response(null, { status: 204 }))
    await expect(removeFromLibrary('t1')).resolves.toBeUndefined()
  })

  it("passes on the API's own error message", async () => {
    answerWith(Response.json({ error: "TMDB doesn't have that title." }, { status: 404 }))
    await expect(addToLibrary({ type: 'tv', id: 1 })).rejects.toThrow("TMDB doesn't have that title.")
  })

  it('explains an error that is not from the API', async () => {
    answerWith(new Response('<h1>Bad gateway</h1>', { status: 502 }))
    await expect(searchTitles('x')).rejects.toThrow("Mitai's server isn't answering")
  })

  it('explains a network failure', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(searchTitles('x')).rejects.toThrow(ApiError)
  })

  it('lets a cancelled request through as it is, not as a failure to show', async () => {
    const controller = new AbortController()
    controller.abort()
    vi.stubGlobal('fetch', async () => {
      throw new DOMException('Aborted', 'AbortError')
    })
    await expect(searchTitles('x', controller.signal)).rejects.not.toBeInstanceOf(ApiError)
  })
})
