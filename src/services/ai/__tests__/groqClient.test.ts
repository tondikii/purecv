import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { AiResumeContext } from '../buildResumeContext'
import {
  generateAchievements,
  generateEducationAchievements,
  generateProjectDescription,
  generateSummary,
  GroqError,
} from '../groqClient'

function mockResponse(body: unknown, status = 200): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  } as unknown as Response
}

function groqPayload(content: string) {
  return { choices: [{ message: { content } }] }
}

const context: AiResumeContext = {
  skills: [{ name: 'React', category: 'Frameworks' }],
  experience: [{ role: 'Frontend Engineer', company: 'Acme', bullets: ['Built a dashboard'] }],
}

describe('groqClient', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_GROQ_API_KEY', 'test-key')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('throws a clear error when the API key is missing', async () => {
    vi.stubEnv('VITE_GROQ_API_KEY', '')
    await expect(generateSummary({}, 'generate')).rejects.toMatchObject({
      name: 'GroqError',
      code: 'MISSING_API_KEY',
    })
  })

  it('returns the trimmed summary text and calls the Groq endpoint correctly', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(groqPayload('  A solid summary.  ')))
    vi.stubGlobal('fetch', fetchMock)

    const result = await generateSummary(context, 'generate')

    expect(result).toBe('A solid summary.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer test-key' })
    const body = JSON.parse(init.body)
    expect(body.model).toBe('openai/gpt-oss-120b')
    expect(body.messages[0].role).toBe('system')
    expect(body.messages[1].role).toBe('user')
    expect(body.messages[1].content).toContain('USER DATA (JSON)')
  })

  it('uses the VITE_GROQ_MODEL override when provided', async () => {
    vi.stubEnv('VITE_GROQ_MODEL', 'openai/gpt-oss-20b')
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(groqPayload('Done')))
    vi.stubGlobal('fetch', fetchMock)

    await generateSummary({}, 'generate')

    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(init.body).model).toBe('openai/gpt-oss-20b')
  })

  it('surfaces a clear MODEL_NOT_FOUND error with the model name on a 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockResponse({ error: { message: 'model not found' } }, 404)),
    )
    await expect(generateSummary({}, 'generate')).rejects.toMatchObject({
      name: 'GroqError',
      code: 'MODEL_NOT_FOUND',
    })
    await expect(generateSummary({}, 'generate')).rejects.toThrow(/openai\/gpt-oss-120b/)
  })

  it('parses achievement bullets from JSON mode output', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        mockResponse(groqPayload('{"bullets":[" Lead a rewrite ", "Shipped feature"]}')),
      )
    vi.stubGlobal('fetch', fetchMock)

    const result = await generateAchievements(context, 'generate')

    expect(result).toEqual(['Lead a rewrite', 'Shipped feature'])
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(init.body).response_format).toEqual({ type: 'json_object' })
  })

  it('throws BAD_RESPONSE for malformed JSON output', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(groqPayload('not json'))))
    await expect(generateAchievements(context, 'polish')).rejects.toMatchObject({
      code: 'BAD_RESPONSE',
    })
  })

  it('throws BAD_RESPONSE when the bullets key is missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(groqPayload('{"foo":"bar"}'))))
    await expect(generateAchievements(context, 'polish')).rejects.toMatchObject({
      code: 'BAD_RESPONSE',
    })
  })

  it('retries once on a 429 rate limit then succeeds', async () => {
    vi.useFakeTimers()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockResponse({ error: { message: 'rate limited' } }, 429))
      .mockResolvedValueOnce(mockResponse(groqPayload('Recovered')))
    vi.stubGlobal('fetch', fetchMock)

    const promise = generateSummary({}, 'generate')
    const assertion = expect(promise).resolves.toBe('Recovered')
    await vi.advanceTimersByTimeAsync(2000)

    await assertion
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('surfaces a clear RATE_LIMIT error when retry is also limited', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({ error: {} }, 429)))

    const promise = generateSummary({}, 'generate')
    const assertion = expect(promise).rejects.toMatchObject({ code: 'RATE_LIMIT' })
    await vi.advanceTimersByTimeAsync(2000)

    await assertion
  })

  it('surfaces a clear UNAUTHORIZED error for invalid keys', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockResponse({ error: { message: 'invalid api key' } }, 401)),
    )
    await expect(generateSummary({}, 'generate')).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
  })

  it('surfaces a clear NETWORK error when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(generateSummary({}, 'generate')).rejects.toMatchObject({ code: 'NETWORK' })
  })

  it('includes the existing draft in polish mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(groqPayload('Polished')))
    vi.stubGlobal('fetch', fetchMock)

    await generateSummary(context, 'polish', 'My draft summary')

    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(init.body).messages[1].content).toContain('My draft summary')
  })

  it('is a recognizable GroqError instance', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockResponse({ error: { message: 'nope' } }, 500)),
    )
    const error = await generateSummary({}, 'generate').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(GroqError)
  })

  it('parses education achievements from JSON mode output', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        mockResponse(groqPayload('{"bullets":[" Dean\'s List ", "Thesis on ML"]}')),
      )
    vi.stubGlobal('fetch', fetchMock)

    const result = await generateEducationAchievements(context, 'generate')

    expect(result).toEqual(["Dean's List", 'Thesis on ML'])
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(init.body).response_format).toEqual({ type: 'json_object' })
    expect(JSON.parse(init.body).messages[1].content).toContain('education entry')
  })

  it('returns a plain paragraph for project descriptions (no JSON mode)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse(groqPayload('  Built an internal dashboard with React.  ')))
    vi.stubGlobal('fetch', fetchMock)

    const result = await generateProjectDescription(context, 'generate')

    expect(result).toBe('Built an internal dashboard with React.')
    const [, init] = fetchMock.mock.calls[0]
    const body = JSON.parse(init.body)
    expect(body.response_format).toBeUndefined() // plain text, not JSON mode
    expect(body.messages[1].content).toContain('2-3 sentences')
  })

  it('includes the existing project draft in polish mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(groqPayload('Polished')))
    vi.stubGlobal('fetch', fetchMock)

    await generateProjectDescription(
      { projects: [{ name: 'Dashboard', description: 'My rough description' }] },
      'polish',
    )

    const [, init] = fetchMock.mock.calls[0]
    const content = JSON.parse(init.body).messages[1].content
    expect(content).toContain('My rough description')
    expect(content).toContain('EXISTING DESCRIPTION')
  })
})
