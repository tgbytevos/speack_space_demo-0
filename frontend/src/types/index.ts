export interface Provider {
  name: string
  base_url: string
  preset_models: string[]
}

export interface ProviderModels {
  provider: string
  models: string[]
}

export interface Conversation {
  id: string
  title: string
  provider: string
  model: string
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'tool' | 'system'
  content: string | null
  tool_calls: string | null
  tool_call_id: string | null
  name: string | null
  created_at: string
}

// SSE event types emitted by the agent loop
export type AgentEventType =
  | 'thinking'
  | 'llm_response'
  | 'tool_start'
  | 'tool_result'
  | 'message'
  | 'done'
  | 'error'

export interface AgentEvent {
  type: AgentEventType
  step?: number
  message?: string
  content?: string
  tool?: string
  args?: Record<string, unknown>
  result?: unknown
  status?: 'success' | 'error'
  call_id?: string
  finish_reason?: string
  tool_calls?: ToolCall[]
  steps?: number
  trace?: AgentEvent[]
}

export interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

// UI-only: enriched chat entry shown in the chat panel
export interface ChatEntry {
  id: string
  type: 'user' | 'assistant' | 'agent_run'
  content?: string
  events?: AgentEvent[]
  isStreaming?: boolean
  error?: string
}
