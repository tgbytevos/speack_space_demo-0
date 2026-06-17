import { Bot, User, AlertCircle } from 'lucide-react'
import type { ChatEntry, AgentEvent } from '../types'
import ToolCallCard from './ToolCallCard'

interface Props {
  entry: ChatEntry
}

function AssistantContent({ events, isStreaming, content, error }: {
  events?: AgentEvent[]
  isStreaming?: boolean
  content?: string
  error?: string
}) {
  if (error) {
    return (
      <div className="flex items-center gap-2 text-danger text-sm">
        <AlertCircle size={14} />
        <span>{error}</span>
      </div>
    )
  }

  // Group tool_start + tool_result pairs
  const toolPairs: { start: AgentEvent; result?: AgentEvent }[] = []
  const toolResultsByCallId = new Map<string, AgentEvent>()
  events?.forEach((e) => {
    if (e.type === 'tool_result' && e.call_id) toolResultsByCallId.set(e.call_id, e)
  })
  events?.forEach((e) => {
    if (e.type === 'tool_start') {
      toolPairs.push({ start: e, result: e.call_id ? toolResultsByCallId.get(e.call_id) : undefined })
    }
  })

  const finalContent = content || events?.find((e) => e.type === 'message')?.content

  return (
    <div className="space-y-2">
      {toolPairs.length > 0 && (
        <div className="space-y-1.5">
          {toolPairs.map((pair, i) => (
            <ToolCallCard key={i} startEvent={pair.start} resultEvent={pair.result} />
          ))}
        </div>
      )}
      {finalContent && (
        <p className="text-sm text-[#e6edf3] leading-relaxed whitespace-pre-wrap">{finalContent}</p>
      )}
      {isStreaming && !finalContent && toolPairs.length === 0 && (
        <div className="flex items-center gap-2 text-[#8b949e] text-sm">
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-[#8b949e] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-[#8b949e] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-[#8b949e] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
          <span>Thinking…</span>
        </div>
      )}
    </div>
  )
}

export default function MessageBubble({ entry }: Props) {
  const isUser = entry.type === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white ${isUser ? 'bg-accent' : 'bg-[#21262d] border border-surface-border'}`}>
        {isUser ? <User size={14} /> : <Bot size={14} className="text-accent" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${isUser
        ? 'bg-accent text-white rounded-tr-sm'
        : 'bg-surface-raised border border-surface-border rounded-tl-sm'
      }`}>
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{entry.content}</p>
        ) : (
          <AssistantContent
            events={entry.events}
            isStreaming={entry.isStreaming}
            content={entry.content}
            error={entry.error}
          />
        )}
      </div>
    </div>
  )
}
