import { useEffect, useRef, useState } from 'react'
import { Send, Bot } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import MessageBubble from './MessageBubble'

export default function ChatPanel() {
  const { activeId, entries, streaming, sendMessage, conversations } = useChatStore()
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const activeEntries = activeId ? (entries[activeId] ?? []) : []
  const activeConv = conversations.find((c) => c.id === activeId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeEntries.length, streaming])

  const handleSend = () => {
    const text = input.trim()
    if (!text || streaming || !activeId) return
    setInput('')
    sendMessage(text)
  }

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!activeId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-surface-raised border border-surface-border flex items-center justify-center">
          <Bot size={28} className="text-accent" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-[#e6edf3]">AI Agent Workspace</h1>
          <p className="text-sm text-[#8b949e] mt-1">Create a new chat or select one from the sidebar.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-surface-border flex items-center gap-2 shrink-0">
        <Bot size={16} className="text-accent" />
        <span className="text-sm font-medium text-[#e6edf3] truncate">{activeConv?.title ?? 'Chat'}</span>
        {activeConv?.model && (
          <span className="ml-auto tag bg-[#21262d] text-[#8b949e] font-mono">{activeConv.model}</span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {activeEntries.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-[#484f58]">
            <Bot size={32} />
            <p className="text-sm">Send a message to start</p>
          </div>
        )}
        {activeEntries.map((entry) => (
          <MessageBubble key={entry.id} entry={entry} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-surface-border shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Message the agent… (Enter to send, Shift+Enter for newline)"
            rows={1}
            disabled={streaming}
            className="input-base flex-1 resize-none min-h-[40px] max-h-32 leading-relaxed py-2.5"
            style={{ height: 'auto' }}
            onInput={(e) => {
              const t = e.currentTarget
              t.style.height = 'auto'
              t.style.height = `${Math.min(t.scrollHeight, 128)}px`
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming || !activeId}
            className="btn-primary h-10 w-10 flex items-center justify-center p-0 shrink-0"
          >
            <Send size={15} />
          </button>
        </div>
        <p className="text-[#484f58] text-[11px] mt-1.5">
          Agent has access to: <span className="font-mono">calculator</span>, <span className="font-mono">search</span>, <span className="font-mono">read_file</span>, <span className="font-mono">list_files</span>
        </p>
      </div>
    </div>
  )
}
