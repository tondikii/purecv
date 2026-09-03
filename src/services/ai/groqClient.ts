/*
 * SECURITY: This calls Groq directly from the browser, which exposes VITE_GROQ_API_KEY
 * to anyone inspecting network requests. This is acceptable for local development only.
 * Before deploying to production, move this call behind a backend proxy (e.g. Vercel Edge
 * Function / Cloudflare Worker) that holds the key server-side.
 *
 * TODO(security): implement server-side proxy and remove the browser key exposure.
 *
 * Model: defaults to `openai/gpt-oss-120b` (available on the free/developer plan).
 * Override with VITE_GROQ_MODEL. Note `llama-3.3-70b-versatile` is Enterprise-only and
 * returns 404 on a free key.
 */

import type { AiResumeContext } from './buildResumeContext'

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b'
const RETRY_DELAY_MS = 1500

export type AiMode = 'generate' | 'polish'

export type GroqErrorCode =
  | 'MISSING_API_KEY'
  | 'RATE_LIMIT'
  | 'UNAUTHORIZED'
  | 'NETWORK'
  | 'BAD_RESPONSE'
  | 'SERVER'
  | 'MODEL_NOT_FOUND'

export class GroqError extends Error {
  readonly code: GroqErrorCode

  constructor(code: GroqErrorCode, message: string) {
    super(message)
    this.name = 'GroqError'
    this.code = code
  }
}

const ERROR_MESSAGES: Record<Exclude<GroqErrorCode, 'MODEL_NOT_FOUND'>, string> = {
  MISSING_API_KEY:
    "You haven't added a Groq API key yet. Put VITE_GROQ_API_KEY in a .env.local file and restart the dev server.",
  RATE_LIMIT: "Groq's free tier is busy right now — give it a moment and try again.",
  UNAUTHORIZED: "Your Groq API key wasn't accepted. Double-check VITE_GROQ_API_KEY in .env.local.",
  NETWORK: "Couldn't reach Groq. Check your internet connection and try again.",
  BAD_RESPONSE: "Groq's answer didn't come back in the expected format. Please try again.",
  SERVER:
    'Groq returned an unexpected status. Check that the configured model is available on your plan (set VITE_GROQ_MODEL) and try again.',
}

function getModel(): string | undefined {
  const model = import.meta.env.VITE_GROQ_MODEL as unknown
  return typeof model === 'string' && model.trim() !== '' ? model.trim() : undefined
}

function getApiKey(): string | undefined {
  const key = import.meta.env.VITE_GROQ_API_KEY as unknown
  return typeof key === 'string' && key.trim() !== '' ? key : undefined
}

type ChatMessage = { role: 'system' | 'user'; content: string }

function getContent(payload: unknown): string | undefined {
  if (typeof payload !== 'object' || payload === null) return undefined
  const choices = (payload as { choices?: unknown }).choices
  if (!Array.isArray(choices) || choices.length === 0) return undefined
  const first = choices[0]
  if (typeof first !== 'object' || first === null) return undefined
  const message = (first as { message?: unknown }).message
  if (typeof message !== 'object' || message === null) return undefined
  const content = (message as { content?: unknown }).content
  return typeof content === 'string' ? content : undefined
}

async function callGroqRaw(messages: ChatMessage[], jsonMode: boolean): Promise<string> {
  const apiKey = getApiKey()
  if (!apiKey) {
    throw new GroqError('MISSING_API_KEY', ERROR_MESSAGES.MISSING_API_KEY)
  }

  const body = {
    model: getModel() ?? DEFAULT_GROQ_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 1500,
    ...(jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
  }

  const attempt = (): Promise<Response> =>
    fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    })

  let response: Response
  try {
    response = await attempt()
  } catch {
    throw new GroqError('NETWORK', ERROR_MESSAGES.NETWORK)
  }

  // Retry once on the free-tier rate limit, then surface a clear message.
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
    try {
      response = await attempt()
    } catch {
      throw new GroqError('NETWORK', ERROR_MESSAGES.NETWORK)
    }
    if (response.status === 429) {
      throw new GroqError('RATE_LIMIT', ERROR_MESSAGES.RATE_LIMIT)
    }
  }

  if (response.status === 401 || response.status === 403) {
    throw new GroqError('UNAUTHORIZED', ERROR_MESSAGES.UNAUTHORIZED)
  }

  // 404 from Groq almost always means the model ID is invalid or not available
  // on the API key's plan (e.g. llama-3.3-70b-versatile is Enterprise-only now).
  if (response.status === 404) {
    const model = getModel() ?? DEFAULT_GROQ_MODEL
    throw new GroqError(
      'MODEL_NOT_FOUND',
      `Groq couldn't find the model "${model}". It may be deprecated or unavailable on your plan — set VITE_GROQ_MODEL in .env.local to an available model (e.g. openai/gpt-oss-120b) and restart the dev server.`,
    )
  }

  if (!response.ok) {
    throw new GroqError('SERVER', `Groq returned ${response.status} — ${ERROR_MESSAGES.SERVER}`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  }

  const content = getContent(payload)
  if (!content) throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  return content
}

const SYSTEM_PROMPT = `You are a resume-writing assistant for Prosume, a privacy-first resume builder.
You only work with the facts the user provides. Never invent, assume, or add companies, employers, dates, titles, degrees, skills, numbers, metrics, or any other fact that is not present in the user's input. Your job is to reformulate, sharpen, and connect the user's own data — never to create new facts.
Use concrete, specific, ATS-friendly language. Avoid empty buzzwords ("results-driven", "dynamic", "passionate", "detail-oriented").`

function jsonContext(context: AiResumeContext): string {
  return JSON.stringify(context, null, 2)
}

function summaryGeneratePrompt(context: AiResumeContext): string {
  return `Write a professional resume summary of 2-4 sentences, ATS-friendly, with no empty buzzwords.
Rules:
- Reflect the user's skills, experience, education, projects, and languages as a WHOLE — connect them naturally instead of paraphrasing a single field.
- Write in the same language as the user's content (detect it automatically; default to English if mixed).
- Use ONLY facts present in the user data below.

USER DATA (JSON):
${jsonContext(context)}`
}

function summaryPolishPrompt(draft: string, context: AiResumeContext): string {
  return `Rewrite the user's existing summary draft below.
Rules:
- Keep its meaning and facts intact; improve clarity, professionalism, and concision.
- Other user data is provided as reference so you can strengthen framing, but do NOT add claims, numbers, or facts absent from the draft or the user data.
- 2-4 sentences, ATS-friendly, no empty buzzwords.
- Write in the same language as the draft.

DRAFT:
${draft.trim()}

USER DATA (JSON):
${jsonContext(context)}`
}

function roleLine(context: AiResumeContext): string {
  const entry = context.experience?.[0]
  if (!entry) return 'Role: (the user has not entered a job title yet)'
  const parts: string[] = []
  if (entry.role) parts.push(entry.role)
  if (entry.company) parts.push(`at ${entry.company}`)
  if (entry.period) parts.push(`(${entry.period})`)
  return parts.length > 0 ? `Role: ${parts.join(' ')}` : 'Role: (no job title yet)'
}

function draftBullets(context: AiResumeContext): string {
  const bullets = context.experience?.[0]?.bullets
  if (!bullets || bullets.length === 0) return '(no draft)'
  return bullets.map((b) => `- ${b}`).join('\n')
}

function educationLine(context: AiResumeContext): string {
  const entry = context.education?.[0]
  if (!entry) return 'Education: (the user has not entered a degree yet)'
  const parts: string[] = []
  if (entry.degree) parts.push(entry.degree)
  if (entry.institution) parts.push(entry.institution)
  if (entry.period) parts.push(`(${entry.period})`)
  return parts.length > 0 ? `Education: ${parts.join(', ')}` : 'Education: (no degree yet)'
}

function educationDraftBullets(context: AiResumeContext): string {
  const bullets = context.education?.[0]?.bullets
  if (!bullets || bullets.length === 0) return '(no draft)'
  return bullets.map((b) => `- ${b}`).join('\n')
}

function educationAchievementsPrompt(mode: AiMode, context: AiResumeContext): string {
  const base = `Write 3-5 achievement-oriented bullet points for this education entry.
Rules:
- Focus on what is relevant to a job application: relevant coursework, academic achievements the user's data already mentions (honors, GPA, awards — NEVER invent numbers or grades), organizational activity, and thesis/capstone projects.
- Reference the user's skills and projects only when they genuinely connect to this education entry (e.g. a thesis or capstone that overlaps with the user's target field) — never present them as part of the education if they are not.
- Use strong, specific, ATS-friendly phrasing.
- Show results ONLY when the user's own draft or data supports it — never invent metrics, numbers, percentages, or dates.
- Reply with JSON only, exactly this shape:
{"bullets": ["bullet one", "bullet two", "bullet three"]}`

  if (mode === 'generate') {
    return `${base}

${educationLine(context)}

DRAFT NOTES (optional source material — do not add facts beyond these):
${educationDraftBullets(context)}

USER DATA (JSON):
${jsonContext(context)}`
  }

  return `${base}
Rewrite the existing bullet points below: sharpen phrasing, keep every original fact, and surface the user's relevant skills/projects where they fit.

${educationLine(context)}

EXISTING BULLETS:
${educationDraftBullets(context)}

USER DATA (JSON):
${jsonContext(context)}`
}

function projectLine(context: AiResumeContext): string {
  const entry = context.projects?.[0]
  if (!entry) return 'Project: (the user has not entered a project name yet)'
  const parts: string[] = []
  if (entry.name) parts.push(entry.name)
  if (entry.link) parts.push(`(${entry.link})`)
  return parts.length > 0 ? `Project: ${parts.join(' ')}` : 'Project: (no name yet)'
}

function projectDraftDescription(context: AiResumeContext): string {
  const description = context.projects?.[0]?.description
  return description && description.trim().length > 0 ? description.trim() : '(no draft)'
}

function projectDescriptionPrompt(mode: AiMode, context: AiResumeContext): string {
  const base = `Write a short project description of 2-3 sentences, ATS-friendly, with no empty buzzwords.
Rules:
- Cover what the project is, the tools/technologies used (drawn from the user's own skills — mention only skills that genuinely fit), and the problem it solved.
- Show impact or results ONLY when the user's own draft or data mentions them — never invent metrics, numbers, users, or outcomes.
- Use ONLY facts present in the user data below.
- Output plain text only — no JSON, no markdown, no bullet points.`

  if (mode === 'generate') {
    return `${base}

${projectLine(context)}

USER DATA (JSON):
${jsonContext(context)}`
  }

  return `${base}
Rewrite the user's existing project description below: keep every fact, sharpen clarity and flow, and surface the user's relevant skills/technologies where they fit.

${projectLine(context)}

EXISTING DESCRIPTION:
${projectDraftDescription(context)}

USER DATA (JSON):
${jsonContext(context)}`
}

function achievementsPrompt(mode: AiMode, context: AiResumeContext): string {
  const base = `Write 3-5 achievement-oriented bullet points for this role.
Rules:
- Use strong action verbs; be specific and ATS-friendly.
- Mention the user's skills/technologies only when they genuinely fit this role.
- Reference the user's projects only as supporting context when clearly related — never present a project as an achievement for this job.
- Show impact or results ONLY when the user's own draft or data supports it — never invent metrics, numbers, percentages, or dates.
- Reply with JSON only, exactly this shape:
{"bullets": ["bullet one", "bullet two", "bullet three"]}`

  if (mode === 'generate') {
    return `${base}

${roleLine(context)}

DRAFT NOTES (optional source material — do not add facts beyond these):
${draftBullets(context)}

USER DATA (JSON):
${jsonContext(context)}`
  }

  return `${base}
Rewrite the existing bullet points below: sharpen phrasing and action verbs, keep every original fact, and surface the user's relevant skills/technologies where they fit.

${roleLine(context)}

EXISTING BULLETS:
${draftBullets(context)}

USER DATA (JSON):
${jsonContext(context)}`
}

function parseBullets(raw: string): string[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  }
  const bullets = (parsed as { bullets?: unknown }).bullets
  if (!Array.isArray(bullets)) {
    throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  }
  const cleaned = bullets
    .filter((b): b is string => typeof b === 'string' && b.trim() !== '')
    .map((b) => b.trim())
  if (cleaned.length === 0) {
    throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  }
  return cleaned
}

/** Generates or polishes a professional summary. `draft` is used only in 'polish' mode. */
export async function generateSummary(
  context: AiResumeContext,
  mode: AiMode,
  draft?: string,
): Promise<string> {
  const user =
    mode === 'polish' && draft?.trim()
      ? summaryPolishPrompt(draft, context)
      : summaryGeneratePrompt(context)
  const content = await callGroqRaw(
    [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: user },
    ],
    false,
  )
  const trimmed = content.trim()
  if (!trimmed) throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  return trimmed
}

/** Generates or polishes achievement bullet points for the single experience entry in `context`. */
export async function generateAchievements(
  context: AiResumeContext,
  mode: AiMode,
): Promise<string[]> {
  const content = await callGroqRaw(
    [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: achievementsPrompt(mode, context) },
    ],
    true,
  )
  return parseBullets(content)
}

/** Generates or polishes academic highlight bullets for the single education entry in `context`. */
export async function generateEducationAchievements(
  context: AiResumeContext,
  mode: AiMode,
): Promise<string[]> {
  const content = await callGroqRaw(
    [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: educationAchievementsPrompt(mode, context) },
    ],
    true,
  )
  return parseBullets(content)
}

/** Generates or polishes the project description for the single project entry in `context`. */
export async function generateProjectDescription(
  context: AiResumeContext,
  mode: AiMode,
): Promise<string> {
  const content = await callGroqRaw(
    [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: projectDescriptionPrompt(mode, context) },
    ],
    false,
  )
  const trimmed = content.trim()
  if (!trimmed) throw new GroqError('BAD_RESPONSE', ERROR_MESSAGES.BAD_RESPONSE)
  return trimmed
}
