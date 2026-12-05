import { levelFromScore } from "../data/riskLevels.js"

/**
 * `buildPreview` is the local rule engine used only for the labeled landing example.
 * `analyzeMessage` sends the user's message or screenshot to the server, which calls Gemini.
 */

const MAX_LENGTH = 4000

export class AnalysisError extends Error {
  constructor(code, message) {
    super(message)
    this.name = "AnalysisError"
    this.code = code
  }
}

const TACTICS = [
  {
    id: "urgency",
    title: "Urgency and artificial deadlines",
    detail:
      "The message pushes you to act immediately so you skip the usual checks.",
    weight: 22,
    patterns: [
      /within\s+\d+\s*(hours?|hrs?|minutes?|mins?)/i,
      /\burgent\b/i,
      /\bimmediately\b/i,
      /\bact now\b/i,
      /\bright away\b/i,
      /\blast chance\b/i,
      /\blimited time\b/i,
      /\bexpires?\s+(today|soon|tonight)\b/i,
    ],
  },
  {
    id: "impersonation",
    title: "Impersonating a trusted organisation",
    detail:
      "It borrows the name of a bank, tax office, courier, or support team you already recognise.",
    weight: 24,
    patterns: [
      /\b(sbi|hdfc|icici|axis bank|paytm|phonepe)\b/i,
      /\bkyc\b/i,
      /\bincome tax\b/i,
      /\b(rbi|uidai)\b/i,
      /\byour bank account\b/i,
      /\b(net ?banking|customer care)\b/i,
      /\b(cyber\s?crime|cyber cell)\b/i,
    ],
  },
  {
    id: "threat",
    title: "Threats if you do not comply",
    detail:
      "Fear of a blocked account, a fine, or legal action is used to make you obey.",
    weight: 22,
    patterns: [
      /\blegal action\b/i,
      /\b(arrest|jail|fir)\b/i,
      /\b(blocked|suspended|frozen)\b/i,
      /\bpermanently (blocked|closed|disabled)\b/i,
    ],
  },
  {
    id: "otp",
    title: "Asking for an OTP or secret code",
    detail:
      "Anyone who asks you to read out or forward a one-time password is trying to enter an account.",
    weight: 34,
    patterns: [
      /\bshare (the |your )?(otp|pin|password|code)\b/i,
      /\b(send|tell|give|forward)( me| us)? (the |your )?(otp|pin|password|cvv)\b/i,
      /\bone[- ]time (password|pin|code)\b/i,
    ],
  },
  {
    id: "secrecy",
    title: "Telling you to keep it secret",
    detail:
      "They do not want you to check with a friend, a family member, or the real company.",
    weight: 16,
    patterns: [
      /\bdo not (tell|inform|share with) anyone\b/i,
      /\bkeep (this|it) (confidential|secret|private)\b/i,
      /\bdo not (discuss|contact) (your )?bank\b/i,
    ],
  },
  {
    id: "payment",
    title: "Pressure to pay or transfer money",
    detail:
      "A fee, fine, or refund charge is how the scam actually takes your money.",
    weight: 26,
    patterns: [
      /\bprocessing fee\b/i,
      /\bgift cards?\b/i,
      /\bupi (id|pin)\b/i,
      /\b(send|transfer|pay) (₹|rs\.?|inr|money)\b/i,
      /\b(bitcoin|crypto|usdt)\b/i,
      /\bpay (a |the )?(small )?(fee|fine|charge)\b/i,
    ],
  },
  {
    id: "prize",
    title: "A prize you did not enter",
    detail:
      "Unexpected winnings are a classic way to collect a fee or a login.",
    weight: 22,
    patterns: [
      /\byou (have )?won\b/i,
      /\bcongratulations\b/i,
      /\b(lottery|jackpot)\b/i,
      /\bclaim (your|the) (prize|reward|cashback)\b/i,
    ],
  },
  {
    id: "delivery",
    title: "Fake delivery or customs problem",
    detail:
      "A stuck parcel is used to justify a small payment or a tracking link.",
    weight: 20,
    patterns: [
      /\bcustoms duty\b/i,
      /\bheld at customs\b/i,
      /\b(parcel|package|shipment) (is|has been) (held|stuck|seized)\b/i,
      /\bdelivery (failed|on hold)\b/i,
      /\breschedule (your )?delivery\b/i,
    ],
  },
  {
    id: "job",
    title: "Unexpected job offer",
    detail:
      "A job you did not apply for, especially one that asks for a fee, is a common way to collect money.",
    weight: 20,
    patterns: [
      /\bwork[- ]from[- ]home\b/i,
      /\byou are selected\b/i,
      /\b(job offer|registration fee)\b/i,
    ],
  },
]

const URL_PATTERN = /https?:\/\/[^\s)]+/gi
const SHORTENERS = /(bit\.ly|tinyurl|t\.co|cutt\.ly|rb\.gy|shorturl|is\.gd)/i
const RISKY_HOST = /\.(xyz|top|click|gq|tk|ml|cf|rest|cam|loan|work)(\/|$)/i
const OFFICIAL_HOST =
  /(sbi\.co\.in|onlinesbi\.sbi|hdfcbank\.com|icicibank\.com|axisbank\.com|uidai\.gov\.in|incometax\.gov\.in)/i

function collectMatches(text, pattern) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
  const expression = new RegExp(pattern.source, flags)
  const found = []
  for (const match of text.matchAll(expression)) {
    const value = match[0]?.trim()
    if (value) found.push(value.length > 120 ? `${value.slice(0, 117)}...` : value)
  }
  return found
}

function isSuspiciousUrl(url) {
  const value = url.toLowerCase()
  if (SHORTENERS.test(value) || RISKY_HOST.test(value)) return true
  if (/\d{1,3}(\.\d{1,3}){3}/.test(value)) return true
  if (OFFICIAL_HOST.test(value)) return false
  return /(kyc|verify|login|secure|update|bank|refund|otp|prize)/i.test(value)
}

function uniquePhrases(phrases, priority = []) {
  const seen = new Set()
  const result = []
  for (const phrase of [...priority, ...phrases]) {
    const key = phrase.toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(phrase)
    if (result.length === 12) break
  }
  return result
}

function joinList(items) {
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`
}

function buildExplanation(tactics, score) {
  if (tactics.length === 0) {
    return "This message does not match the common scam patterns this preview looks for, such as urgent threats, requests for an OTP, or odd payment links. That is not proof it is genuine. If money or personal details are involved, confirm it in the organisation’s own app or with a phone number you already trust."
  }

  const ids = new Set(tactics.map((tactic) => tactic.id))
  const signs = []
  if (ids.has("urgency")) signs.push("a deadline that pushes you to act fast")
  if (ids.has("threat")) signs.push("a threat if you do not comply")
  if (ids.has("impersonation")) signs.push("the name of a bank or authority")
  if (ids.has("delivery")) signs.push("a parcel or customs problem")
  if (ids.has("otp")) signs.push("a request for an OTP or another secret code")
  if (ids.has("payment")) signs.push("pressure to pay or transfer money")
  if (ids.has("prize")) signs.push("a prize you were not expecting")
  if (ids.has("job")) signs.push("a job offer you were not expecting")
  if (ids.has("link")) signs.push("a link you should not open from the message")
  if (ids.has("secrecy")) signs.push("a warning not to tell anyone")

  const lead =
    score >= 72
      ? "This looks like a scam."
      : score >= 46
        ? "Treat this message as suspicious."
        : "This message has a few warning signs."

  return `${lead} It includes ${joinList(signs)}. The aim is to make you click, pay, or share a code before you have time to check. Pause, and confirm anything important through a channel you already trust.`
}

function buildActions(level, tactics) {
  const ids = new Set(tactics.map((tactic) => tactic.id))
  const actions = [
    "Do not click links, call numbers, or reply from inside this message.",
    "Check the organisation through its official app or a website you open yourself.",
  ]

  if (ids.has("otp")) {
    actions.push(
      "Never share an OTP, PIN, or password. A real bank or company will not ask for one on chat.",
    )
  }

  if (ids.has("payment") || ids.has("prize") || ids.has("delivery") || ids.has("job")) {
    actions.push(
      "Do not pay a fee, fine, or refund charge. Paying does not unlock an account or a parcel.",
    )
  }

  if (level === "high" || level === "critical") {
    actions.push(
      "If you already paid or shared a code, contact your bank straight away and report the message.",
    )
  } else if (tactics.length === 0) {
    actions.push("If you were not expecting this message, you can ignore it.")
  } else {
    actions.push("Ask someone you trust to read it with you before you do anything.")
  }

  return actions
}

function sentenceAround(text, match) {
  if (!match) return ""
  const index = text.toLowerCase().indexOf(match.toLowerCase())
  if (index < 0) return match
  const before = text.slice(0, index)
  const startBreak = Math.max(
    before.lastIndexOf("."),
    before.lastIndexOf("!"),
    before.lastIndexOf("?"),
    before.lastIndexOf("\n"),
  )
  const start = startBreak < 0 ? 0 : startBreak + 1
  let end = text.length
  for (let cursor = index + match.length; cursor < text.length; cursor += 1) {
    const char = text[cursor]
    if (char === "\n") {
      end = cursor
      break
    }
    if (char === "!" || char === "?") {
      end = cursor + 1
      break
    }
    if (char === "." && (cursor + 1 >= text.length || /\s/.test(text[cursor + 1]))) {
      end = cursor + 1
      break
    }
  }
  const sentence = text.slice(start, end).replace(/\s+/g, " ").trim()
  if (!sentence || sentence.length > 160) return match
  return sentence
}

function bestEvidence(text, matches) {
  if (!matches?.length) return ""
  const longest = matches.reduce((best, item) => (item.length > best.length ? item : best))
  return sentenceAround(text, longest)
}

function buildVerdict(tactics, score) {
  if (tactics.length === 0) {
    return "This check did not find the common scam patterns it looks for. That is not proof the message is genuine."
  }

  const ids = new Set(tactics.map((tactic) => tactic.id))
  if (ids.has("impersonation") && ids.has("otp")) {
    return "This message shows signs of someone pretending to be an organisation and asking for a secret code."
  }
  if (ids.has("delivery") && (ids.has("payment") || ids.has("link") || ids.has("urgency"))) {
    return "This message shows signs of a delivery or customs problem used to push a payment or a link."
  }
  if (ids.has("job") || (ids.has("prize") && ids.has("payment"))) {
    return "This message shows signs of an offer that asks you to pay or act before you have checked it."
  }
  if (ids.has("threat") && (ids.has("payment") || ids.has("secrecy") || ids.has("urgency"))) {
    return "This message combines a threat with pressure to act quickly or privately."
  }
  if (score >= 72) {
    return "This message contains several warning signs these rules associate with scams. That is a reason to stop, not a final verdict."
  }
  if (score >= 46) {
    return "This message contains warning signs worth reading before you click, pay, or reply."
  }
  return "This message has a few warning signs. Read them before you decide what to do."
}

export function buildPreview(text, { hasScreenshot = false } = {}) {
  const tactics = []
  const phrases = []
  const orderedTactics = [...TACTICS].sort((a, b) => b.weight - a.weight)

  for (const tactic of orderedTactics) {
    const matches = tactic.patterns.flatMap((pattern) => collectMatches(text, pattern))
    if (matches.length === 0) continue
    tactics.push({
      id: tactic.id,
      title: tactic.title,
      detail: tactic.detail,
      weight: tactic.weight,
      evidence: bestEvidence(text, matches),
    })
    phrases.push(...matches)
  }

  const urls = collectMatches(text, URL_PATTERN)
  const suspiciousUrls = urls.filter(isSuspiciousUrl)
  if (suspiciousUrls.length > 0) {
    tactics.push({
      id: "link",
      title: "A risky link",
      detail:
        "The link does not look like an official address. It may be a copy of a real login page.",
      weight: 26,
      evidence: suspiciousUrls[0] || "",
    })
    phrases.push(...suspiciousUrls)
  } else if (urls.length > 0) {
    tactics.push({
      id: "link",
      title: "A link you should open yourself",
      detail:
        "Even a normal-looking link is safer to ignore. Go to the service from your own bookmark or app.",
      weight: 8,
      evidence: urls[0] || "",
    })
    phrases.push(...urls)
  }

  let score = tactics.reduce((total, tactic) => total + tactic.weight, 0)
  if (tactics.length >= 3) score += 8
  const ids = new Set(tactics.map((tactic) => tactic.id))
  if (ids.has("otp") && ids.has("link")) score = Math.max(score, 84)
  if (tactics.length === 0) score = 8
  score = Math.max(0, Math.min(96, score))

  const riskLevel = levelFromScore(score)

  return {
    riskLevel,
    score,
    suspiciousPhrases: uniquePhrases(phrases, suspiciousUrls.length > 0 ? suspiciousUrls : urls),
    tactics: tactics.map(({ id, title, detail, evidence }) => ({
      id,
      title,
      detail,
      evidence: evidence || "",
    })),
    verdict: buildVerdict(tactics, score),
    explanation: buildExplanation(tactics, score),
    actions: buildActions(riskLevel, tactics),
    hasScreenshot,
    source: "rules",
  }
}

const THREAT_ICONS = {
  "Fake authority": "impersonation",
  "Bank and KYC fraud": "impersonation",
  "Digital arrest": "threat",
  "OTP or PIN request": "otp",
  "Suspicious link": "link",
  "Payment request": "payment",
  Urgency: "urgency",
  "Fake job offer": "job",
  "Investment fraud": "payment",
  Secrecy: "secrecy",
  "Personal information": "otp",
}

export function validateAnalysisInput({ text = "", hasScreenshot = false } = {}) {
  const trimmed = text.trim()

  if (!trimmed && !hasScreenshot) {
    throw new AnalysisError(
      "empty",
      "Paste a message or add a screenshot before running a check.",
    )
  }

  if (trimmed && trimmed.length < 12 && !hasScreenshot) {
    throw new AnalysisError(
      "too_short",
      "That is too short to judge. Paste the full message, including any link.",
    )
  }

  if (trimmed.length > MAX_LENGTH) {
    throw new AnalysisError(
      "too_long",
      "That message is over 4,000 characters. Paste only the suspicious text.",
    )
  }

  return trimmed
}

function mapGeminiResult(result, { hasScreenshot }) {
  return {
    riskLevel: String(result.riskLevel || "LOW").toLowerCase(),
    score: result.riskScore,
    suspiciousPhrases: (result.detectedThreats || []).map((threat) => threat.evidence),
    tactics: (result.detectedThreats || []).map((threat) => ({
      id: THREAT_ICONS[threat.type] || "other",
      title: threat.title,
      detail: threat.explanation,
      evidence: threat.evidence,
    })),
    verdict: result.verdict,
    explanation: result.summary,
    actions: result.recommendedActions,
    links: result.suspiciousLinks || [],
    hasScreenshot,
    extractedText: result.extractedText || "",
    source: "gemini",
  }
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const value = String(reader.result || "")
      const match = value.match(/^data:([^;]+);base64,(.+)$/)
      if (!match) {
        reject(new AnalysisError("invalid_image", "Use a PNG, JPG, or WEBP image."))
        return
      }
      resolve({
        mimeType: match[1] === "image/jpg" ? "image/jpeg" : match[1],
        data: match[2],
      })
    }
    reader.onerror = () => reject(new AnalysisError("invalid_image", "That image could not be read."))
    reader.readAsDataURL(file)
  })
}

export async function analyzeMessage({ text = "", file = null, sendImage = false } = {}) {
  const trimmed = text.trim()
  const image = sendImage ? await readFile(file) : null

  let response
  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: image ? "" : trimmed, image }),
    })
  } catch {
    throw new AnalysisError(
      "unavailable",
      "The AI service is temporarily unavailable. Check your connection and try again.",
    )
  }

  let body
  try {
    body = await response.json()
  } catch {
    throw new AnalysisError(
      "unavailable",
      "The AI service is temporarily unavailable. Try again in a moment.",
    )
  }

  if (!response.ok) {
    throw new AnalysisError(
      body?.error?.code || "unavailable",
      body?.error?.message || "The AI service is temporarily unavailable. Try again in a moment.",
    )
  }

  return mapGeminiResult(body, { hasScreenshot: Boolean(image) })
}

export async function checkEngine() {
  try {
    const response = await fetch("/api/analyze")
    if (!response.ok) return "unavailable"
    const body = await response.json()
    return body.configured ? "ready" : "missing"
  } catch {
    return "unavailable"
  }
}
