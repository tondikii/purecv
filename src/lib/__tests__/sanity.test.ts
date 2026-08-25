import { describe, it, expect } from 'vitest'

describe('sanity', () => {
  it('works', () => {
    expect(1 + 1).toBe(2)
  })

  it('fake-indexeddb is available', async () => {
    const request = indexedDB.open('sanity-test', 1)
    expect(request).toBeDefined()
  })
})
