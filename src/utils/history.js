const KEY = "scamshield.checks"
const LIMIT = 20

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}

export function loadChecks() {
  return read()
}

export function saveCheck(result, preview) {
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    preview: preview.replace(/\s+/g, " ").trim().slice(0, 96),
    riskLevel: result.riskLevel,
    score: result.score,
    verdict: result.verdict,
    explanation: result.explanation,
    tactics: result.tactics.map(({ id, title, detail, evidence }) => ({
      id,
      title,
      detail,
      evidence,
    })),
    actions: result.actions,
    links: result.links || [],
    source: result.source,
  }
  const next = [entry, ...read().filter((item) => item.preview !== entry.preview)].slice(0, LIMIT)
  write(next)
  return { entries: next, entry }
}

export function deleteCheck(id) {
  const next = read().filter((item) => item.id !== id)
  write(next)
  return next
}

export function clearChecks() {
  write([])
  return []
}
