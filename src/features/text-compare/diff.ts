export type InlinePart = {
  text: string
  changed: boolean
}

export type DiffChange = {
  type: 'same' | 'added' | 'removed'
  text: string
  leftLine?: number
  rightLine?: number
  parts?: InlinePart[]
}

export type DiffRow = {
  left?: DiffChange
  right?: DiffChange
}

function createInlineDiff(leftText: string, rightText: string) {
  const left = Array.from(leftText)
  const right = Array.from(rightText)
  const cells = (left.length + 1) * (right.length + 1)

  if (cells > 250_000) {
    let start = 0
    while (start < left.length && start < right.length && left[start] === right[start]) start += 1

    let leftEnd = left.length
    let rightEnd = right.length
    while (leftEnd > start && rightEnd > start && left[leftEnd - 1] === right[rightEnd - 1]) {
      leftEnd -= 1
      rightEnd -= 1
    }

    return {
      left: [
        ...(start ? [{ text: left.slice(0, start).join(''), changed: false }] : []),
        ...(leftEnd > start ? [{ text: left.slice(start, leftEnd).join(''), changed: true }] : []),
        ...(leftEnd < left.length ? [{ text: left.slice(leftEnd).join(''), changed: false }] : []),
      ],
      right: [
        ...(start ? [{ text: right.slice(0, start).join(''), changed: false }] : []),
        ...(rightEnd > start ? [{ text: right.slice(start, rightEnd).join(''), changed: true }] : []),
        ...(rightEnd < right.length ? [{ text: right.slice(rightEnd).join(''), changed: false }] : []),
      ],
    }
  }

  const width = right.length + 1
  const matrix = new Uint32Array((left.length + 1) * width)
  const changes: Array<{ type: 'same' | 'removed' | 'added'; char: string }> = []

  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      const index = i * width + j
      matrix[index] = left[i] === right[j]
        ? matrix[(i + 1) * width + j + 1] + 1
        : Math.max(matrix[(i + 1) * width + j], matrix[i * width + j + 1])
    }
  }

  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      changes.push({ type: 'same', char: left[i] })
      i += 1
      j += 1
    } else if (matrix[(i + 1) * width + j] >= matrix[i * width + j + 1]) {
      changes.push({ type: 'removed', char: left[i] })
      i += 1
    } else {
      changes.push({ type: 'added', char: right[j] })
      j += 1
    }
  }
  while (i < left.length) {
    changes.push({ type: 'removed', char: left[i] })
    i += 1
  }
  while (j < right.length) {
    changes.push({ type: 'added', char: right[j] })
    j += 1
  }

  const leftParts: InlinePart[] = []
  const rightParts: InlinePart[] = []
  let index = 0
  while (index < changes.length) {
    const change = changes[index]
    if (change.type === 'same') {
      leftParts.push({ text: change.char, changed: false })
      rightParts.push({ text: change.char, changed: false })
      index += 1
      continue
    }

    const removed: string[] = []
    const added: string[] = []
    while (index < changes.length && changes[index].type !== 'same') {
      if (changes[index].type === 'removed') removed.push(changes[index].char)
      else added.push(changes[index].char)
      index += 1
    }
    if (removed.length) leftParts.push({ text: removed.join(''), changed: true })
    if (added.length) rightParts.push({ text: added.join(''), changed: true })
  }

  return { left: leftParts, right: rightParts }
}

export function splitLines(text: string) {
  if (!text) return []
  const lines = text.split(/\r\n|\n|\r/)
  if (lines[lines.length - 1] === '') lines.pop()
  return lines
}

export function createDiff(leftText: string, rightText: string, ignoreWhitespace: boolean) {
  const left = splitLines(leftText)
  const right = splitLines(rightText)
  const width = right.length + 1
  const cells = (left.length + 1) * width
  const matrix = cells <= 3_000_000 ? new Uint32Array(cells) : null
  const equal = (a: string, b: string) =>
    ignoreWhitespace ? a.replace(/\s+/g, '') === b.replace(/\s+/g, '') : a === b
  const changes: DiffChange[] = []

  if (!matrix) {
    let start = 0
    while (start < left.length && start < right.length && equal(left[start], right[start])) {
      changes.push({ type: 'same', text: left[start], leftLine: start + 1, rightLine: start + 1 })
      start += 1
    }

    let leftEnd = left.length - 1
    let rightEnd = right.length - 1
    while (leftEnd >= start && rightEnd >= start && equal(left[leftEnd], right[rightEnd])) {
      leftEnd -= 1
      rightEnd -= 1
    }

    for (let i = start; i <= leftEnd; i += 1) {
      changes.push({ type: 'removed', text: left[i], leftLine: i + 1 })
    }
    for (let i = start; i <= rightEnd; i += 1) {
      changes.push({ type: 'added', text: right[i], rightLine: i + 1 })
    }
    for (let offset = 0; offset < left.length - leftEnd - 1; offset += 1) {
      const leftIndex = leftEnd + 1 + offset
      const rightIndex = rightEnd + 1 + offset
      changes.push({
        type: 'same',
        text: left[leftIndex],
        leftLine: leftIndex + 1,
        rightLine: rightIndex + 1,
      })
    }
  } else {
    for (let i = left.length - 1; i >= 0; i -= 1) {
      for (let j = right.length - 1; j >= 0; j -= 1) {
        const index = i * width + j
        matrix[index] = equal(left[i], right[j])
          ? matrix[(i + 1) * width + j + 1] + 1
          : Math.max(matrix[(i + 1) * width + j], matrix[i * width + j + 1])
      }
    }

    let i = 0
    let j = 0
    while (i < left.length && j < right.length) {
      if (equal(left[i], right[j])) {
        changes.push({ type: 'same', text: left[i], leftLine: i + 1, rightLine: j + 1 })
        i += 1
        j += 1
      } else if (matrix[(i + 1) * width + j] >= matrix[i * width + j + 1]) {
        changes.push({ type: 'removed', text: left[i], leftLine: i + 1 })
        i += 1
      } else {
        changes.push({ type: 'added', text: right[j], rightLine: j + 1 })
        j += 1
      }
    }

    while (i < left.length) {
      changes.push({ type: 'removed', text: left[i], leftLine: i + 1 })
      i += 1
    }
    while (j < right.length) {
      changes.push({ type: 'added', text: right[j], rightLine: j + 1 })
      j += 1
    }
  }

  const rows: DiffRow[] = []
  let index = 0
  while (index < changes.length) {
    if (changes[index].type === 'same') {
      rows.push({ left: changes[index], right: changes[index] })
      index += 1
      continue
    }

    const removed: DiffChange[] = []
    const added: DiffChange[] = []
    while (index < changes.length && changes[index].type !== 'same') {
      const change = changes[index]
      if (change.type === 'removed') removed.push(change)
      else added.push(change)
      index += 1
    }
    const count = Math.max(removed.length, added.length)
    for (let offset = 0; offset < count; offset += 1) {
      const leftChange = removed[offset]
      const rightChange = added[offset]
      if (leftChange && rightChange) {
        const parts = createInlineDiff(leftChange.text, rightChange.text)
        leftChange.parts = parts.left
        rightChange.parts = parts.right
      }
      rows.push({ left: leftChange, right: rightChange })
    }
  }

  return {
    rows,
    added: changes.filter((change) => change.type === 'added').length,
    removed: changes.filter((change) => change.type === 'removed').length,
  }
}
