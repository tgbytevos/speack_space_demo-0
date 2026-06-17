interface Props {
  data: unknown
  indent?: number
}

function renderValue(value: unknown, indent: number): JSX.Element {
  if (value === null) return <span className="text-[#ff7b72]">null</span>
  if (typeof value === 'boolean') return <span className="text-[#79c0ff]">{String(value)}</span>
  if (typeof value === 'number') return <span className="text-[#f8c8a0]">{value}</span>
  if (typeof value === 'string') return <span className="text-[#a5d6ff]">"{value}"</span>

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-[#8b949e]">[]</span>
    return (
      <span>
        <span className="text-[#e6edf3]">{'['}</span>
        <div style={{ paddingLeft: `${indent * 16}px` }}>
          {value.map((item, i) => (
            <div key={i}>
              {renderValue(item, indent + 1)}
              {i < value.length - 1 && <span className="text-[#8b949e]">,</span>}
            </div>
          ))}
        </div>
        <span className="text-[#e6edf3]">{']'}</span>
      </span>
    )
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return <span className="text-[#8b949e]">{'{}'}</span>
    return (
      <span>
        <span className="text-[#e6edf3]">{'{'}</span>
        <div style={{ paddingLeft: `${indent * 16}px` }}>
          {entries.map(([k, v], i) => (
            <div key={k}>
              <span className="text-[#7ee787]">"{k}"</span>
              <span className="text-[#e6edf3]">: </span>
              {renderValue(v, indent + 1)}
              {i < entries.length - 1 && <span className="text-[#8b949e]">,</span>}
            </div>
          ))}
        </div>
        <span className="text-[#e6edf3]">{'}'}</span>
      </span>
    )
  }

  return <span>{String(value)}</span>
}

export default function JsonViewer({ data, indent = 0 }: Props) {
  let parsed = data
  if (typeof data === 'string') {
    try { parsed = JSON.parse(data) } catch { /* keep as string */ }
  }
  return (
    <pre className="font-mono text-xs leading-relaxed overflow-auto p-3 rounded-lg bg-[#0d1117] text-[#e6edf3]">
      {renderValue(parsed, indent + 1)}
    </pre>
  )
}
