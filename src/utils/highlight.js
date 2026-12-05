export function splitByPhrases(text, phrases) {
  if (!text) return []

  const ranges = []
  const lower = text.toLowerCase()
  const sorted = [...new Set(phrases.filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  )

  for (const phrase of sorted) {
    const needle = phrase.toLowerCase()
    if (needle.length < 2) continue

    let from = 0
    while (from < text.length) {
      const start = lower.indexOf(needle, from)
      if (start === -1) break
      const end = start + needle.length
      const overlaps = ranges.some((range) => start < range.end && end > range.start)
      if (!overlaps) ranges.push({ start, end })
      from = end
    }
  }

  ranges.sort((a, b) => a.start - b.start)

  const parts = []
  let cursor = 0
  for (const range of ranges) {
    if (range.start > cursor) {
      parts.push({ text: text.slice(cursor, range.start), match: false })
    }
    parts.push({ text: text.slice(range.start, range.end), match: true })
    cursor = range.end
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), match: false })
  }
  return parts
}
