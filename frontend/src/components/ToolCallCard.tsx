import { useState } from 'react'
import { ChevronDown, ChevronRight, Wrench, CheckCircle2, XCircle } from 'lucide-react'
import type { AgentEvent } from '../types'
import JsonViewer from './JsonViewer'

interface Props {
  startEvent: AgentEvent
  resultEvent?: AgentEvent
}

export default function ToolCallCard({ startEvent, resultEvent }: Props) {
  const [open, setOpen] = useState(false)
  const isError = resultEvent?.status === 'error'
  const isDone = !!resultEvent

  return (
    <div className="border border-surface-border rounded-lg overflow-hidden text-xs">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-surface-hover hover:bg-[#21262d] transition-colors text-left"
      >
        <Wrench size={12} className="text-[#8b949e] shrink-0" />
        <span className="font-mono font-medium text-[#e6edf3]">{startEvent.tool}</span>
        <span className="text-[#8b949e] truncate flex-1">
          {Object.entries(startEvent.args ?? {})
            .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
            .join(', ')}
        </span>
        <span className="shrink-0 ml-auto">
          {!isDone ? (
            <span className="tag bg-[#21262d] text-[#8b949e] animate-pulse">running…</span>
          ) : isError ? (
            <XCircle size={14} className="text-danger" />
          ) : (
            <CheckCircle2 size={14} className="text-success" />
          )}
        </span>
        {open ? (
          <ChevronDown size={12} className="text-[#8b949e] shrink-0" />
        ) : (
          <ChevronRight size={12} className="text-[#8b949e] shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-surface-border">
          <div className="px-3 pt-2 pb-1">
            <p className="text-[#8b949e] mb-1 uppercase tracking-wide text-[10px]">Input</p>
            <JsonViewer data={startEvent.args} />
          </div>
          {resultEvent && (
            <div className="px-3 pb-2 border-t border-surface-border pt-2">
              <p className={`mb-1 uppercase tracking-wide text-[10px] ${isError ? 'text-danger' : 'text-[#8b949e]'}`}>
                {isError ? 'Error' : 'Output'}
              </p>
              <JsonViewer data={resultEvent.result} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
