import { useMemo } from 'react'
import { Activity, Wrench, Braces, CheckCircle2, XCircle, Loader2, Server } from 'lucide-react'
import { useChatStore } from '../store/chatStore'
import type { AgentEvent } from '../types'
import JsonViewer from './JsonViewer'

function StepBadge({ step }: { step: number }) {
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#21262d] text-[#8b949e] text-[10px] font-mono shrink-0">
      {step}
    </span>
  )
}

function TraceItem({ event }: { event: AgentEvent }) {
  if (event.type === 'thinking') {
    return (
      <div className="flex items-center gap-2 text-[#8b949e] text-xs py-1">
        <StepBadge step={event.step!} />
        <Loader2 size={11} className="animate-spin" />
        <span>LLM call…</span>
      </div>
    )
  }

  if (event.type === 'tool_start') {
    return (
      <div className="flex items-center gap-2 text-xs py-1">
        <StepBadge step={event.step!} />
        <Wrench size={11} className="text-warning shrink-0" />
        <span className="text-warning font-mono">{event.tool}</span>
        <span className="text-[#8b949e] truncate">
          {Object.keys(event.args ?? {}).join(', ')}
        </span>
      </div>
    )
  }

  if (event.type === 'tool_result') {
    return (
      <div className="flex items-center gap-2 text-xs py-1 pl-7">
        {event.status === 'error' ? (
          <XCircle size={11} className="text-danger shrink-0" />
        ) : (
          <CheckCircle2 size={11} className="text-success shrink-0" />
        )}
        <span className={event.status === 'error' ? 'text-danger' : 'text-success'}>
          {event.status === 'error' ? 'Error' : 'OK'}
        </span>
      </div>
    )
  }

  if (event.type === 'message') {
    return (
      <div className="flex items-center gap-2 text-xs py-1">
        <StepBadge step={event.step!} />
        <CheckCircle2 size={11} className="text-success shrink-0" />
        <span className="text-success">Final answer</span>
      </div>
    )
  }

  if (event.type === 'error') {
    return (
      <div className="flex items-center gap-2 text-xs py-1 text-danger">
        <XCircle size={11} className="shrink-0" />
        <span className="truncate">{event.message}</span>
      </div>
    )
  }

  return null
}

export default function WorkspacePanel() {
  const { entries, activeId } = useChatStore()

  const activeEntries = activeId ? (entries[activeId] ?? []) : []
  const lastRun = [...activeEntries].reverse().find((e) => e.type === 'agent_run')
  const allEvents = lastRun?.events ?? []

  const toolPairs = useMemo(() => {
    const resultMap = new Map<string, AgentEvent>()
    allEvents.forEach((e) => {
      if (e.type === 'tool_result' && e.call_id) resultMap.set(e.call_id, e)
    })
    return allEvents
      .filter((e) => e.type === 'tool_start')
      .map((e) => ({ start: e, result: e.call_id ? resultMap.get(e.call_id) : undefined }))
  }, [allEvents])

  const finalMsg = allEvents.find((e) => e.type === 'message')
  const isStreaming = lastRun?.isStreaming

  const providerInfo = allEvents.find((e) => (e as any).type === 'provider_info') as any

  const steps = allEvents.filter(
    (e) => e.type === 'thinking' || e.type === 'tool_start' || e.type === 'tool_result' || e.type === 'message' || e.type === 'error'
  )

  return (
    <aside className="panel w-72 shrink-0 flex flex-col h-full border-l border-surface-border">
      <div className="px-4 py-3 border-b border-surface-border">
        <h2 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">Workspace</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Provider / Model badge */}
        {providerInfo && (
          <div className="px-3 py-2 border-b border-surface-border flex items-center gap-2">
            <Server size={11} className="text-accent shrink-0" />
            <span className="text-xs font-mono text-accent">{providerInfo.provider}</span>
            <span className="text-[#484f58] text-xs">/</span>
            <span className="text-xs font-mono text-[#8b949e] truncate">{providerInfo.model}</span>
          </div>
        )}

        {/* Agent Trace */}
        <section className="p-3 border-b border-surface-border">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={12} className="text-accent" />
            <span className="text-xs font-medium text-[#8b949e] uppercase tracking-wide">Agent Trace</span>
            {isStreaming && <Loader2 size={10} className="text-accent animate-spin ml-auto" />}
          </div>
          {steps.length === 0 && (
            <p className="text-[#484f58] text-xs">Waiting for a run…</p>
          )}
          <div className="space-y-0.5">
            {steps.map((e, i) => <TraceItem key={i} event={e} />)}
          </div>
        </section>

        {/* Tool Calls */}
        {toolPairs.length > 0 && (
          <section className="p-3 border-b border-surface-border">
            <div className="flex items-center gap-2 mb-2">
              <Wrench size={12} className="text-warning" />
              <span className="text-xs font-medium text-[#8b949e] uppercase tracking-wide">Tool Calls</span>
              <span className="ml-auto tag bg-[#21262d] text-[#8b949e]">{toolPairs.length}</span>
            </div>
            <div className="space-y-2">
              {toolPairs.map((pair, i) => (
                <div key={i} className="rounded-lg border border-surface-border overflow-hidden text-xs">
                  <div className="flex items-center gap-2 px-3 py-2 bg-surface-hover">
                    <Wrench size={10} className="text-warning shrink-0" />
                    <span className="font-mono font-medium text-[#e6edf3]">{pair.start.tool}</span>
                    {pair.result ? (
                      pair.result.status === 'error' ? (
                        <XCircle size={10} className="text-danger ml-auto" />
                      ) : (
                        <CheckCircle2 size={10} className="text-success ml-auto" />
                      )
                    ) : (
                      <Loader2 size={10} className="text-accent ml-auto animate-spin" />
                    )}
                  </div>
                  {pair.result && (
                    <div className="p-2 border-t border-surface-border">
                      <JsonViewer data={pair.result.result} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* JSON Output */}
        {finalMsg?.content && (() => {
          let parsed: unknown = null
          try { parsed = JSON.parse(finalMsg.content!) } catch { return null }
          return (
            <section className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Braces size={12} className="text-[#7ee787]" />
                <span className="text-xs font-medium text-[#8b949e] uppercase tracking-wide">JSON Output</span>
              </div>
              <JsonViewer data={parsed} />
            </section>
          )
        })()}
      </div>
    </aside>
  )
}
