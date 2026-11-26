import { useState, type ReactNode } from 'react'
import JsonFormatter from './features/json-formatter/JsonFormatter'
import MarkdownViewer from './features/markdown-viewer/MarkdownViewer'
import SingleLineFormatter from './features/single-line/SingleLineFormatter'
import TextCompareTool from './features/text-compare/TextCompareTool'
import ToolTabs, { type ToolId } from './components/ToolTabs'
import './App.css'

const pageCopy: Record<ToolId, { eyebrow: string; title: ReactNode; description: string }> = {
  compare: {
    eyebrow: 'METİN KARŞILAŞTIRMA ARACI',
    title: <>Farkları <span>anında</span> görün.</>,
    description: 'İki metni karşılaştırın, değişen satırları kolayca bulun.',
  },
  json: {
    eyebrow: 'JSON BİÇİMLENDİRİCİ',
    title: <>JSON’unuzu <span>düzenleyin.</span></>,
    description: 'Karışık JSON verisini okunaklı ve düzenli hale getirin.',
  },
  'single-line': {
    eyebrow: 'TEK SATIR DÖNÜŞTÜRÜCÜ',
    title: <>Metni <span>tek satıra</span> indirin.</>,
    description: 'Satır sonlarını ve fazla boşlukları tek boşluğa dönüştürün.',
  },
  markdown: {
    eyebrow: 'MARKDOWN VIEWER',
    title: <>Markdown’ı <span>önizleyin.</span></>,
    description: 'Markdown yazın, biçimlendirilmiş halini anında görün.',
  },
}

function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('compare')
  const copy = pageCopy[activeTool]

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Tools ana sayfa">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>tools<span className="brand-light">.</span></span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Ücretsiz ve tarayıcınızda</span>
      </header>

      <section className="intro">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          {copy.eyebrow}
        </div>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
      </section>

      <ToolTabs activeTool={activeTool} onSelect={setActiveTool} />

      <div id={`${activeTool}-panel`} role="tabpanel" aria-labelledby={`${activeTool}-tab`}>
        {activeTool === 'compare' && <TextCompareTool />}
        {activeTool === 'json' && <JsonFormatter />}
        {activeTool === 'single-line' && <SingleLineFormatter />}
        {activeTool === 'markdown' && <MarkdownViewer />}
      </div>

      <footer className="footer">
        <span>İçerikleriniz yalnızca tarayıcınızda işlenir.</span>
        <span>Basitçe, satır satır.</span>
      </footer>
    </main>
  )
}

export default App
