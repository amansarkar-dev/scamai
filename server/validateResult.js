const LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
const BANDS = {
  LOW: [0, 24],
  MEDIUM: [25, 49],
  HIGH: [50, 74],
  CRITICAL: [75, 100],
}

const THREAT_TYPES = new Set([
  "Fake authority",
  "Bank and KYC fraud",
  "Digital arrest",
  "OTP or PIN request",
  "Suspicious link",
  "Payment request",
  "Urgency",
  "Fake job offer",
  "Investment fraud",
  "Secrecy",
  "Personal information",
  "Other",
])

export class ResultError extends Error {
  constructor(code, message) {
    super(message)
    this.name = "ResultError"
    this.code = code
  }
}

function asText(value, max) {
  if (typeof value !== "string") return ""
  return value.replace(/\s+/g, " ").trim().slice(0, max)
}

function normalized(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim()
}

function quotedIn(source, quote) {
  const needle = normalized(quote)
  if (needle.length < 2) return false
  return normalized(source).includes(needle)
}

function clampScore(level, score) {
  const [min, max] = BANDS[level]
  const number = Number(score)
  if (!Number.isFinite(number)) return min
  return Math.max(min, Math.min(max, Math.round(number)))
}

export function validateAnalysisResult(raw, sourceText, { fromImage = false } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ResultError("invalid_response", "The AI service returned an unusable response.")
  }

  let extractedText = null
  if (fromImage) {
    const transcript = asText(raw.extractedText, 4000)
    if (!transcript) {
      throw new ResultError(
        "unreadable",
        "This screenshot could not be read. Try a clearer image, or paste the message text.",
      )
    }
    extractedText = transcript
  }

  const source = fromImage ? extractedText : sourceText
  const threats = Array.isArray(raw.detectedThreats) ? raw.detectedThreats : []
  const detectedThreats = []

  for (const item of threats) {
    if (!item || typeof item !== "object") continue
    const evidence = asText(item.evidence, 240)
    const title = asText(item.title, 120)
    const explanation = asText(item.explanation, 400)
    if (!evidence || !title || !explanation || !quotedIn(source, evidence)) continue
    const type = THREAT_TYPES.has(item.type) ? item.type : "Other"
    const severity = SEVERITIES.includes(item.severity) ? item.severity : "MEDIUM"
    detectedThreats.push({ type, title, evidence, explanation, severity })
    if (detectedThreats.length === 8) break
  }

  const links = Array.isArray(raw.suspiciousLinks) ? raw.suspiciousLinks : []
  const suspiciousLinks = []
  for (const item of links) {
    if (!item || typeof item !== "object") continue
    const url = asText(item.url, 300)
    const reason = asText(item.reason, 240)
    if (!url || !reason || !quotedIn(source, url)) continue
    suspiciousLinks.push({ url, reason })
    if (suspiciousLinks.length === 5) break
  }

  let riskLevel = LEVELS.includes(raw.riskLevel) ? raw.riskLevel : "LOW"
  if (detectedThreats.length === 0) riskLevel = "LOW"
  const riskScore = clampScore(riskLevel, raw.riskScore)

  const fallbackVerdict =
    detectedThreats.length === 0
      ? "No quoted warning signs were found in this message. That does not prove it is safe."
      : "This message contains warning signs worth pausing over. That is not proof of fraud."

  const verdict = asText(raw.verdict, 280) || fallbackVerdict
  const summary =
    asText(raw.summary, 900) ||
    "The judgment is based only on wording that could be quoted from the message. A quiet result is not a guarantee, and a high score is not proof of fraud."

  const actions = []
  if (Array.isArray(raw.recommendedActions)) {
    for (const action of raw.recommendedActions) {
      const text = asText(action, 200)
      if (!text) continue
      actions.push(text)
      if (actions.length === 6) break
    }
  }
  if (actions.length === 0) {
    actions.push("Pause before you click, pay, or share a code from this message.")
    actions.push("Check the organisation in its official app or with a number you already trust.")
  }

  return {
    riskLevel,
    riskScore,
    verdict,
    summary,
    detectedThreats,
    suspiciousLinks,
    recommendedActions: actions,
    extractedText,
  }
}
