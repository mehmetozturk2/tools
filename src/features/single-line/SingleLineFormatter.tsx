import { useState } from 'react'
import CopyIcon from '../../components/CopyIcon'
import '../../styles/formatter.css'

export default function SingleLineFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  const convert = () => {
    const singleLine = input.replace(/\s+/g, ' ').trim()
    setOutput(singleLine)
    setMessage(singleLine ? 'Metin tek satıra dönüştürüldü.' : 'Dönüştürülecek bir içerik girin.')
    setHasError(!singleLine)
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
      setMessage('Tek satırlık metin panoya kopyalandı.')
      setHasError(false)
    } catch (error) {
      setMessage(error instanceof Error ? `Kopyalama başarısız: ${error.message}` : 'Panoya kopyalanamadı.')
      setHasError(true)
    }
  }

  return (
    <section className="formatter-section" aria-label="Çok satırlı metni tek satıra dönüştür">
      <div className="formatter-toolbar single-line-toolbar">
        <span className="single-line-hint">Tüm satır sonları ve ardışık boşluklar tek boşlukla değiştirilir.</span>
        <div className="formatter-actions">
          <button className="text-button" type="button" onClick={clear}>Temizle</button>
          <button className="compare-button" type="button" onClick={convert}>
            Tek satıra dönüştür
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10h12m0 0-5-5m5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="formatter-editor-grid">
        <div className="formatter-editor-card">
          <div className="formatter-editor-heading">
            <span>Çok satırlı metin</span>
            <span className="editor-tag">GİRİŞ</span>
          </div>
          <textarea
            aria-label="Tek satıra dönüştürülecek metin"
            spellCheck={false}
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setOutput('')
              setMessage('')
              setHasError(false)
            }}
            placeholder={'Metninizi buraya yapıştırın...\nSatır sonları tek boşluğa dönüşür.'}
          />
          <div className="editor-foot">
            <span>{input.length.toLocaleString('tr-TR')} karakter</span>
            <span>{input ? `${input.split(/\r\n|\n|\r/).length} satır` : 'GİRİŞ'}</span>
          </div>
        </div>
        <div className="formatter-editor-card">
          <div className="formatter-editor-heading">
            <span>Tek satırlık sonuç</span>
            <button className="copy-button" type="button" onClick={copyOutput} disabled={!output}>
              <CopyIcon />
              Kopyala
            </button>
          </div>
          <textarea
            aria-label="Tek satıra dönüştürülmüş sonuç"
            className="formatter-output"
            spellCheck={false}
            readOnly
            value={output}
            placeholder="Dönüştürülmüş metin burada görünecek."
          />
          <div className="editor-foot">
            <span>{output ? `${output.length.toLocaleString('tr-TR')} karakter` : 'Sonuç bekleniyor'}</span>
            <span>1 satır</span>
          </div>
        </div>
      </div>
      <div className={`formatter-message ${hasError ? 'error' : ''}`} role="status" aria-live="polite">
        {message || 'İçerik yalnızca bu tarayıcıda işlenir.'}
      </div>
    </section>
  )
}
