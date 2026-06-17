import type { Conversation, Message, AgentEvent, Provider, ProviderModels } from '../types'

const BASE = '/api'

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`${res.status}: ${text}`)
  }
  return res.json()
}

// ── Conversations ─────────────────────────────────────────────────────────────

export const listConversations = () => req<Conversation[]>('/conversations')

export const createConversation = (title = 'New Chat', provider = '', model = '') =>
  req<Conversation>('/conversations', {
    method: 'POST',
    body: JSON.stringify({ title, provider, model }),
  })

export const deleteConversation = (id: string) =>
  fetch(`${BASE}/conversations/${id}`, { method: 'DELETE' })

export const getMessages = (convId: string) =>
  req<Message[]>(`/conversations/${convId}/messages`)

// ── Providers & Models ────────────────────────────────────────────────────────

export const listProviders = () => req<Provider[]>('/providers')

export const listModels = (provider?: string) =>
  req<ProviderModels[]>(`/models${provider ? `?provider=${encodeURIComponent(provider)}` : ''}`)

export const listTools = () =>
  req<{ tools: { name: string; description: string }[] }>('/tools')

// ── Streaming chat ────────────────────────────────────────────────────────────

export function streamChat(
  convId: string,
  message: string,
  options: {
    provider?: string
    model?: string
    maxSteps?: number
    systemPrompt?: string
    onEvent: (event: AgentEvent) => void
    onDone: () => void
    onError: (err: Error) => void
  },
): AbortController {
  const controller = new AbortController()

  ;(async () => {
    try {
      const res = await fetch(`${BASE}/conversations/${convId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          provider: options.provider,
          model: options.model,
          max_steps: options.maxSteps,
          system_prompt: options.systemPrompt,
        }),
        signal: controller.signal,
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') {
            options.onDone()
            return
          }
          try {
            const event: AgentEvent = JSON.parse(data)
            options.onEvent(event)
          } catch {
            // ignore malformed lines
          }
        }
      }
      options.onDone()
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        options.onError(err as Error)
      }
    }
  })()

  return controller
}

// ── JSON structured output ────────────────────────────────────────────────────

export const chatJson = (
  convId: string,
  message: string,
  schema?: object,
  systemPrompt?: string,
) =>
  req<{ result: unknown }>(`/conversations/${convId}/chat-json`, {
    method: 'POST',
    body: JSON.stringify({ message, schema, system_prompt: systemPrompt }),
  })
