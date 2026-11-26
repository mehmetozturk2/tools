import { useMemo, useRef, useState } from 'react'
import { createDiff, splitLines, type DiffChange } from './diff'
import './TextCompareTool.css'

const initialLeft = `Merhaba, dünya!
Metinleri yan yana karşılaştır.
Değişen satırlar kolayca bulunur.
Sonuçları ekip arkadaşlarınla paylaş.`

const initialRight = `Merhaba, dünya!
Metinleri hızlıca karşılaştır.
Değişen satırlar kolayca bulunur.
Sonuçları ekibinle paylaş.
Yeni sürüm hazır.`

export default function TextCompareTool() {
  const [leftText, setLeftText] = useState(initialLeft)
  const [rightText, setRightText] = useState(initialRight)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const [currentChangeIndex, setCurrentChangeIndex] = useState(-1)
  const resultRef = useRef<HTMLElement>(null)
  const { rows, added, removed } = useMemo(
    () => createDiff(leftText, rightText, ignoreWhitespace),
    [leftText, rightText, ignoreWhitespace],
  )
  const changedRowIndices = useMemo(
    () => rows.reduce<number[]>((indices, row, index) => {
      if (
        row.left?.type === 'added'
        || row.left?.type === 'removed'
        || row.right?.type === 'added'
        || row.right?.type === 'removed'
      ) {
        indices.push(index)
      }
      return indices
    }, []),
    [rows],
  )
  const changeIndexByRow = useMemo(
    () => new Map(changedRowIndices.map((rowIndex, changeIndex) => [rowIndex, changeIndex])),
    [changedRowIndices],
  )

  const compare = () => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const navigateChanges = (direction: -1 | 1) => {
    if (changedRowIndices.length === 0) return
    const nextIndex = currentChangeIndex < 0
      ? direction === 1 ? 0 : changedRowIndices.length - 1
      : (currentChangeIndex + direction + changedRowIndices.length) % changedRowIndices.length

    setCurrentChangeIndex(nextIndex)
    requestAnimationFrame(() => {
      resultRef.current
        ?.querySelector(`[data-change-index="${nextIndex}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const updateLeftText = (value: string) => {
    setLeftText(value)
    setCurrentChangeIndex(-1)
  }

  const updateRightText = (value: string) => {
    setRightText(value)
    setCurrentChangeIndex(-1)
  }

  const clearTexts = () => {
    setLeftText('')
    setRightText('')
    setCurrentChangeIndex(-1)
  }

  const swapTexts = () => {
    setLeftText(rightText)
    setRightText(leftText)
    setCurrentChangeIndex(-1)
  }

  return (
    <>
      <section className="compare-section" aria-label="Metinleri karşılaştır">
        <div className="editor-grid">
          <TextEditor
            title="İlk metin"
            subtitle="ORİJİNAL"
            value={leftText}
            onChange={updateLeftText}
            side="left"
          />
          <div className="editor-divider" aria-hidden="true">
            <span>VS</span>
          </div>
          <TextEditor
            title="İkinci metin"
            subtitle="GÜNCEL"
            value={rightText}
            onChange={updateRightText}
            side="right"
          />
        </div>

        <div className="toolbar">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(event) => {
                setIgnoreWhitespace(event.target.checked)
                setCurrentChangeIndex(-1)
              }}
            />
            <span className="toggle" aria-hidden="true" />
            Boşlukları yok say
          </label>
          <div className="toolbar-actions">
            <button className="text-button" type="button" onClick={swapTexts} aria-label="Metinlerin yerini değiştir">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 6h11m0 0-3-3m3 3-3 3M16 14H5m0 0 3 3m-3-3 3-3" />
              </svg>
              Yer değiştir
            </button>
            <button className="text-button clear-button" type="button" onClick={clearTexts}>
              Temizle
            </button>
            <button className="compare-button" type="button" onClick={compare}>
              Karşılaştır
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h12m0 0-5-5m5 5-5 5" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <section className="results-section" ref={resultRef} aria-labelledby="results-heading">
        <div className="results-heading">
          <div>
            <div className="eyebrow results-eyebrow"><span className="eyebrow-line" /> KARŞILAŞTIRMA SONUCU</div>
            <h2 id="results-heading">Değişiklikler</h2>
          </div>
          <div className="results-tools">
            <div className="diff-navigation" aria-label="Değişen satırlar arasında gezinme">
              <button
                type="button"
                className="diff-nav-button"
                aria-label="Önceki değişen satır"
                disabled={changedRowIndices.length === 0}
                onClick={() => navigateChanges(-1)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m5 12 5-5 5 5" />
                </svg>
              </button>
              <span className="diff-nav-count" aria-live="polite">
                {currentChangeIndex < 0 ? 0 : currentChangeIndex + 1} / {changedRowIndices.length}
              </span>
              <button
                type="button"
                className="diff-nav-button"
                aria-label="Sonraki değişen satır"
                disabled={changedRowIndices.length === 0}
                onClick={() => navigateChanges(1)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m5 8 5 5 5-5" />
                </svg>
              </button>
            </div>
            <div className="summary">
              <span className="summary-item"><i className="legend-dot added-dot" />{added} eklenen</span>
              <span className="summary-item"><i className="legend-dot removed-dot" />{removed} silinen</span>
            </div>
          </div>
        </div>

        {rows.length > 0 ? (
          <div className="diff-view" role="table" aria-label="Satır bazında karşılaştırma">
            <div className="diff-header" role="row">
              <div role="columnheader">İLK METİN</div>
              <div role="columnheader">İKİNCİ METİN</div>
            </div>
            <div className="diff-body">
              {rows.map((row, index) => {
                const changeIndex = changeIndexByRow.get(index)
                const isCurrentChange = changeIndex === currentChangeIndex
                return (
                  <div
                    className={`diff-row ${isCurrentChange ? 'diff-row-current' : ''}`}
                    role="row"
                    key={`${index}-${row.left?.text ?? row.right?.text ?? ''}`}
                    data-change-index={changeIndex}
                  >
                    <DiffCell change={row.left} />
                    <DiffCell change={row.right} />
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">Aa</span>
            <strong>Karşılaştırmaya hazır</strong>
            <p>Farkları görmek için yukarıya iki metin ekleyin.</p>
          </div>
        )}
      </section>
    </>
  )
}

function TextEditor({
  title,
  subtitle,
  value,
  onChange,
  side,
}: {
  title: string
  subtitle: string
  value: string
  onChange: (value: string) => void
  side: 'left' | 'right'
}) {
  const lineCount = splitLines(value).length
  return (
    <div className={`editor-card editor-${side}`}>
      <div className="editor-heading">
        <div className="editor-title">
          <span className={`side-indicator ${side}`} />
          <span>{title}</span>
        </div>
        <span className="editor-tag">{subtitle}</span>
      </div>
      <textarea
        aria-label={title}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Metninizi buraya yapıştırın..."
      />
      <div className="editor-foot">
        <span>{lineCount} satır</span>
        <span>{value.length.toLocaleString('tr-TR')} karakter</span>
      </div>
    </div>
  )
}

function DiffCell({ change }: { change?: DiffChange }) {
  const parts = change?.parts ?? (change ? [{ text: change.text, changed: change.type !== 'same' }] : [])
  return (
    <div className={`diff-cell ${change ? `diff-${change.type}` : 'diff-blank'}`} role="cell">
      {change && (
        <>
          <span className="line-number">{change.leftLine ?? change.rightLine}</span>
          <span className="change-sign" aria-hidden="true">
            {change.type === 'added' ? '+' : change.type === 'removed' ? '−' : ''}
          </span>
          <span className="line-content">
            {parts.length > 0
              ? parts.map((part, index) => (
                <span className={part.changed ? 'inline-change' : undefined} key={index}>
                  {part.text || '\u00a0'}
                </span>
              ))
              : '\u00a0'}
          </span>
        </>
      )}
    </div>
  )
}
