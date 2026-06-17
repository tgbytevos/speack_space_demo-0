import { Plus, Trash2, MessageSquare } from 'lucide-react'
import { useChatStore } from '../store/chatStore'

export default function Sidebar() {
  const { conversations, activeId, selectConversation, newConversation, deleteConversation } = useChatStore()

  return (
    <aside className="panel w-56 shrink-0 flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-surface-border">
        <button
          onClick={newConversation}
          className="w-full flex items-center justify-center gap-2 btn-primary py-2"
        >
          <Plus size={14} />
          New Chat
        </button>
      </div>

      {/* Conversation list */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {conversations.length === 0 && (
          <p className="text-[#484f58] text-xs text-center mt-4">No conversations yet</p>
        )}
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`group flex items-center gap-2 rounded-lg px-2 py-2 cursor-pointer transition-colors ${
              activeId === conv.id
                ? 'bg-surface-hover text-[#e6edf3]'
                : 'text-[#8b949e] hover:bg-surface-hover hover:text-[#e6edf3]'
            }`}
            onClick={() => selectConversation(conv.id)}
          >
            <MessageSquare size={13} className="shrink-0" />
            <span className="flex-1 truncate text-xs">{conv.title}</span>
            <button
              onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id) }}
              className="hidden group-hover:flex p-0.5 rounded hover:text-danger transition-colors"
            >
              <Trash2 size={11} />
            </button>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-surface-border">
        <p className="text-[#484f58] text-[11px] text-center">AI Agent Workspace</p>
      </div>
    </aside>
  )
}
