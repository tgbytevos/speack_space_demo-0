import { Settings, Cpu, Server, ChevronDown } from 'lucide-react'
import { useChatStore } from '../store/chatStore'

export default function Header() {
  const {
    providers,
    providerModels,
    selectedProvider,
    selectedModel,
    setProvider,
    setModel,
  } = useChatStore()

  const models = selectedProvider ? (providerModels[selectedProvider] ?? []) : []

  return (
    <header className="h-12 border-b border-surface-border bg-surface-raised flex items-center px-4 gap-3 shrink-0 z-10">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-2">
        <Cpu size={16} className="text-accent" />
        <span className="text-sm font-semibold text-[#e6edf3]">AI Agent</span>
      </div>

      <div className="w-px h-5 bg-surface-border" />

      {/* Provider selector */}
      {providers.length > 0 && (
        <div className="flex items-center gap-1.5">
          <Server size={12} className="text-[#8b949e]" />
          <span className="text-xs text-[#8b949e]">Provider</span>
          <div className="relative">
            <select
              value={selectedProvider}
              onChange={(e) => setProvider(e.target.value)}
              className="input-base py-1 text-xs h-7 pr-6 appearance-none cursor-pointer"
            >
              {providers.map((p) => (
                <option key={p.name} value={p.name}>{p.name}</option>
              ))}
            </select>
            <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8b949e] pointer-events-none" />
          </div>
        </div>
      )}

      {/* Model selector */}
      {models.length > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[#8b949e]">Model</span>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setModel(e.target.value)}
              className="input-base py-1 text-xs h-7 max-w-[200px] pr-6 appearance-none cursor-pointer"
            >
              {models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8b949e] pointer-events-none" />
          </div>
        </div>
      )}

      {/* Current selection badge (when no preset models, show manual input feel) */}
      {models.length === 0 && selectedProvider && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-[#8b949e]">Model</span>
          <input
            type="text"
            value={selectedModel}
            onChange={(e) => setModel(e.target.value)}
            placeholder="e.g. qwen2.5:7b"
            className="input-base py-1 text-xs h-7 w-40 font-mono"
          />
        </div>
      )}

      <button className="btn-ghost p-2 ml-auto">
        <Settings size={14} />
      </button>
    </header>
  )
}
