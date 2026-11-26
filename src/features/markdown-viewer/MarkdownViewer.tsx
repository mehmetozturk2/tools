import { useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import '../../styles/markdown-viewer.css'

const exampleMarkdown = `# Markdown Viewer

Markdown metninizi yazın veya yapıştırın; önizleme anında güncellensin.

## Özellikler

- **Kalın** ve *italik* yazı
- [Bağlantılar](https://example.com)
- Başlıklar, listeler ve alıntılar

\`\`\`js
const greeting = 'Merhaba, dünya!'
console.log(greeting)
\`\`\`
`

export default function MarkdownViewer() {
  const [markdown, setMarkdown] = useState(exampleMarkdown)
  const [message, setMessage] = useState('')
  const renderedHtml = useMemo(
    () => DOMPurify.sanitize(marked.parse(markdown, { async: false })),
    [markdown],
  )

  const clear = () => {
    setMarkdown('')
    setMessage('')
  }

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown)
      setMessage('Markdown panoya kopyalandı.')
    } catch (error) {
      setMessage(error instanceof Error ? `Kopyalama başarısız: ${error.message}` : 'Panoya kopyalanamadı.')
    }
  }

  return (
    <section className="markdown-section" aria-label="Markdown önizleyici">
      <div className="markdown-toolbar">
        <span className="markdown-hint">Markdown yazın, biçimlendirilmiş halini anında görün.</span>
        <div className="markdown-actions">
          <button className="text-button" type="button" onClick={clear}>Temizle</button>
          <button className="copy-button" type="button" onClick={copyMarkdown} disabled={!markdown}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="7" y="7" width="9" height="10" rx="1.5" />
              <path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v7A1.5 1.5 0 0 0 5.5 14H7" />
            </svg>
            Markdown’ı kopyala
          </button>
        </div>
      </div>

      <div className="markdown-workspace">
        <div className="markdown-pane">
          <div className="markdown-pane-heading">
            <span>Markdown</span>
            <span className="editor-tag">{markdown.length.toLocaleString('tr-TR')} KARAKTER</span>
          </div>
          <textarea
            aria-label="Markdown metni"
            spellCheck={false}
            value={markdown}
            onChange={(event) => {
              setMarkdown(event.target.value)
              setMessage('')
            }}
            placeholder="# Başlık&#10;&#10;Markdown metninizi buraya yazın..."
          />
        </div>
        <div className="markdown-pane">
          <div className="markdown-pane-heading">
            <span>Önizleme</span>
            <span className="markdown-live"><span className="status-dot" /> CANLI</span>
          </div>
          {markdown.trim() ? (
            <article
              className="markdown-preview"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          ) : (
            <div className="markdown-empty">Önizleme burada görünecek.</div>
          )}
        </div>
      </div>
      <div className="markdown-footer" role="status" aria-live="polite">
        {message || 'Markdown içeriğiniz yalnızca bu tarayıcıda işlenir.'}
      </div>
    </section>
  )
}
