# Tools

Small browser-based text tools:

- **Text comparison:** Displays line and character differences between two texts and supports navigation between changes.
- **JSON beautifier:** Validates JSON data and formats it using the selected indentation.
- **Convert to one line:** Replaces line breaks and consecutive whitespace with a single space.
- **Markdown viewer:** Safely previews Markdown content.

Text is never sent to a server; all tools process it locally in the browser.

## Development

Node.js and npm must be installed.

```bash
npm install
npm run dev
```

## Checks

```bash
npm run lint
npm run build
npm run preview
```

## Project structure

```text
src/
  components/              # Tool selection and shared interface components
  features/
    json-formatter/        # JSON formatter
    markdown-viewer/       # Markdown editor and preview
    single-line/           # Multi-line to single-line converter
    text-compare/          # Text comparison interface and diff algorithm
  styles/                  # Shared styles across tools
```
