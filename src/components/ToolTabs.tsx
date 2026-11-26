export type ToolId = 'compare' | 'json' | 'single-line' | 'markdown'

const tools: Array<{ id: ToolId; label: string; path: string }> = [
  {
    id: 'compare',
    label: 'Metin karşılaştırma',
    path: 'M3 4.5h5.5v11H3zM11.5 4.5H17v11h-5.5zM8.5 10h3',
  },
  {
    id: 'json',
    label: 'JSON beautify',
    path: 'M7 3H5.5A1.5 1.5 0 0 0 4 4.5v2A1.5 1.5 0 0 1 2.5 8 1.5 1.5 0 0 1 4 9.5v2A1.5 1.5 0 0 0 5.5 13H7m6-10h1.5A1.5 1.5 0 0 1 16 4.5v2A1.5 1.5 0 0 0 17.5 8 1.5 1.5 0 0 0 16 9.5v2a1.5 1.5 0 0 1-1.5 1.5H13M8 6l-2 3 2 3m4-6 2 3-2 3',
  },
  {
    id: 'single-line',
    label: 'Tek satıra indir',
    path: 'M3 6h14M3 10h14M3 14h14M6 4l-3 2 3 2m8 0 3 2-3 2',
  },
  {
    id: 'markdown',
    label: 'Markdown viewer',
    path: 'M3 5.5A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5zM6 12V8l2 2 2-2v4m3-2h3m0 0-1.5-1.5M16 10l-1.5 1.5',
  },
]

export default function ToolTabs({
  activeTool,
  onSelect,
}: {
  activeTool: ToolId
  onSelect: (tool: ToolId) => void
}) {
  return (
    <nav className="tool-tabs" role="tablist" aria-label="Araç seçimi">
      {tools.map((tool) => (
        <button
          id={`${tool.id}-tab`}
          className={`tool-tab ${activeTool === tool.id ? 'active' : ''}`}
          type="button"
          role="tab"
          aria-selected={activeTool === tool.id}
          aria-controls={`${tool.id}-panel`}
          onClick={() => onSelect(tool.id)}
          key={tool.id}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={tool.path} />
          </svg>
          {tool.label}
        </button>
      ))}
    </nav>
  )
}
