import { create } from 'zustand'
import type { Conversation, ChatEntry, AgentEvent, Provider, ProviderModels } from '../types'
import * as api from '../api/client'

interface ChatStore {
  conversations: Conversation[]
  activeId: string | null
  entries: Record<string, ChatEntry[]>
  streaming: boolean

  // Provider / model selection
  providers: Provider[]
  providerModels: Record<string, string[]>   // provider name → model list
  selectedProvider: string
  selectedModel: string

  loadConversations: () => Promise<void>
  selectConversation: (id: string) => Promise<void>
  newConversation: () => Promise<void>
  deleteConversation: (id: string) => Promise<void>

  sendMessage: (text: string) => void

  loadProviders: () => Promise<void>
  setProvider: (provider: string) => Promise<void>
  setModel: (model: string) => void
}

export const useChatStore = create<ChatStore>((set, get) => ({
  conversations: [],
  activeId: null,
  entries: {},
  streaming: false,

  providers: [],
  providerModels: {},
  selectedProvider: '',
  selectedModel: '',

  // ── Conversations ───────────────────────────────────────────────────────────

  loadConversations: async () => {
    const conversations = await api.listConversations()
    set({ conversations })
  },

  selectConversation: async (id) => {
    set({ activeId: id })
    if (!get().entries[id]) {
      const messages = await api.getMessages(id)
      const entries: ChatEntry[] = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          id: m.id,
          type: m.role as 'user' | 'assistant',
          content: m.content ?? '',
        }))
      set((s) => ({ entries: { ...s.entries, [id]: entries } }))
    }
    // Sync the header selectors with this conversation's provider/model
    const conv = get().conversations.find((c) => c.id === id)
    if (conv?.provider) {
      set({ selectedProvider: conv.provider, selectedModel: conv.model })
      // Ensure models are loaded for this provider
      if (!get().providerModels[conv.provider]) {
        const [data] = await api.listModels(conv.provider)
        set((s) => ({ providerModels: { ...s.providerModels, [conv.provider]: data?.models ?? [] } }))
      }
    }
  },

  newConversation: async () => {
    const { selectedProvider, selectedModel } = get()
    const conv = await api.createConversation('New Chat', selectedProvider, selectedModel)
    set((s) => ({
      conversations: [conv, ...s.conversations],
      activeId: conv.id,
      entries: { ...s.entries, [conv.id]: [] },
    }))
  },

  deleteConversation: async (id) => {
    await api.deleteConversation(id)
    set((s) => {
      const conversations = s.conversations.filter((c) => c.id !== id)
      const { [id]: _removed, ...entries } = s.entries
      return {
        conversations,
        entries,
        activeId: s.activeId === id ? (conversations[0]?.id ?? null) : s.activeId,
      }
    })
  },

  // ── Messaging ───────────────────────────────────────────────────────────────

  sendMessage: (text) => {
    const { activeId, selectedProvider, selectedModel } = get()
    if (!activeId || !text.trim()) return

    const userId = `user-${Date.now()}`
    const runId = `run-${Date.now()}`
    const userEntry: ChatEntry = { id: userId, type: 'user', content: text }
    const runEntry: ChatEntry = { id: runId, type: 'agent_run', events: [], isStreaming: true }

    set((s) => ({
      streaming: true,
      entries: {
        ...s.entries,
        [activeId]: [...(s.entries[activeId] ?? []), userEntry, runEntry],
      },
    }))

    api.streamChat(activeId, text, {
      provider: selectedProvider || undefined,
      model: selectedModel || undefined,
      onEvent: (event: AgentEvent) => {
        set((s) => {
          const convEntries = [...(s.entries[activeId] ?? [])]
          const idx = convEntries.findIndex((e) => e.id === runId)
          if (idx === -1) return s
          convEntries[idx] = {
            ...convEntries[idx],
            events: [...(convEntries[idx].events ?? []), event],
          }
          return { entries: { ...s.entries, [activeId]: convEntries } }
        })
      },
      onDone: () => {
        set((s) => {
          const convEntries = [...(s.entries[activeId] ?? [])]
          const idx = convEntries.findIndex((e) => e.id === runId)
          if (idx !== -1) {
            const run = convEntries[idx]
            const finalMsg = run.events?.find((e) => e.type === 'message')?.content ?? ''
            convEntries[idx] = { ...run, isStreaming: false, content: finalMsg }
          }
          api.listConversations().then((conversations) => set({ conversations }))
          return { streaming: false, entries: { ...s.entries, [activeId]: convEntries } }
        })
      },
      onError: (err) => {
        set((s) => {
          const convEntries = [...(s.entries[activeId] ?? [])]
          const idx = convEntries.findIndex((e) => e.id === runId)
          if (idx !== -1) {
            convEntries[idx] = { ...convEntries[idx], isStreaming: false, error: err.message }
          }
          return { streaming: false, entries: { ...s.entries, [activeId]: convEntries } }
        })
      },
    })
  },

  // ── Providers & Models ──────────────────────────────────────────────────────

  loadProviders: async () => {
    try {
      const providers = await api.listProviders()
      if (providers.length === 0) return

      // Load models for every provider in parallel
      const allModels = await api.listModels()
      const providerModels: Record<string, string[]> = {}
      allModels.forEach((pm: ProviderModels) => {
        providerModels[pm.provider] = pm.models
      })

      const defaultProvider = providers[0].name
      const defaultModel = providerModels[defaultProvider]?.[0] ?? ''

      set({ providers, providerModels, selectedProvider: defaultProvider, selectedModel: defaultModel })
    } catch {
      // backend not running yet
    }
  },

  setProvider: async (provider) => {
    set({ selectedProvider: provider, selectedModel: '' })
    // Fetch models for this provider if not cached
    if (!get().providerModels[provider]) {
      try {
        const [data] = await api.listModels(provider)
        if (data) {
          set((s) => ({
            providerModels: { ...s.providerModels, [provider]: data.models },
            selectedModel: data.models[0] ?? '',
          }))
        }
      } catch { /* ignore */ }
    } else {
      const models = get().providerModels[provider] ?? []
      set({ selectedModel: models[0] ?? '' })
    }
  },

  setModel: (model) => set({ selectedModel: model }),
}))
