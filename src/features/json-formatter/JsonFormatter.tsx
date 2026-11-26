import { useState } from 'react'
import CopyIcon from '../../components/CopyIcon'
import '../../styles/formatter.css'

export default function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [indentSize, setIndentSize] = useState(2)
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  const formatJson = () => {
    try {
      const parsed: unknown = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, indentSize))
      setMessage('JSON başarıyla biçimlendirildi.')
      setHasError(false)
    } catch (error) {
      setOutput('')
      setMessage(error instanceof Error ? error.message : 'JSON biçimlendirilemedi.')
      setHasError(true)
    }
  }

  const clear = () => {
    setInput('')
    setOutput('')
    setMessage('')
    setHasError(false)
  }

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setMessage('Biçimlendirilmiş JSON panoya kopyalandı.')
      setHasError(false)
    } catch (error) {
      setMessage(error instanceof Error ? `Kopyalama başarısız: ${error.message}` : 'Panoya kopyalanamadı.')
      setHasError(true)
    }
  }

  return (
    <section className="formatter-section" aria-label="JSON biçimlendirici">
      <div className="formatter-toolbar">
        <label className="indent-control">
          Girinti
          <select value={indentSize} onChange={(event) => setIndentSize(Number(event.target.value))}>
            <option value={2}>2 boşluk</option>
            <option value={4}>4 boşluk</option>
          </select>
        </label>
        <div className="formatter-actions">
          <button className="text-button" type="button" onClick={clear}>Temizle</button>
          <button className="compare-button" type="button" onClick={formatJson}>
            Biçimlendir
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10h12m0 0-5-5m5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="formatter-editor-grid">
        <div className="formatter-editor-card">
          <div className="formatter-editor-heading">
            <span>JSON girişi</span>
            <span className="editor-tag">GİRİŞ</span>
          </div>
          <textarea
            aria-label="Biçimlendirilecek JSON"
            spellCheck={false}
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setOutput('')
              setMessage('')
              setHasError(false)
            }}
            placeholder={'{"name":"Ada","active":true,"roles":["admin","editor"]}'}
          />
          <div className="editor-foot">
            <span>{input.length.toLocaleString('tr-TR')} karakter</span>
            <span>JSON</span>
          </div>
        </div>
        <div className="formatter-editor-card">
          <div className="formatter-editor-heading">
            <span>Biçimlendirilmiş sonuç</span>
            <button className="copy-button" type="button" onClick={copyOutput} disabled={!output}>
              <CopyIcon />
              Kopyala
            </button>
          </div>
          <textarea
            aria-label="Biçimlendirilmiş JSON sonucu"
            className="formatter-output"
            spellCheck={false}
            readOnly
            value={output}
            placeholder="Biçimlendirilmiş JSON burada görünecek."
          />
          <div className="editor-foot">
            <span>{output ? `${output.split('\n').length} satır` : 'Sonuç bekleniyor'}</span>
            <span>JSON</span>
          </div>
        </div>
      </div>
      <div className={`formatter-message ${hasError ? 'error' : ''}`} role="status" aria-live="polite">
        {message || 'JSON veriniz yalnızca bu tarayıcıda işlenir.'}
      </div>
    </section>
  )
}
