import { DEFAULT_MODEL, callGemini } from "./gemini.js"
import { ResultError, validateAnalysisResult } from "./validateResult.js"

const MAX_TEXT = 4000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const TYPES = new Set(["image/png", "image/jpeg", "image/webp"])

const MESSAGES = {
  missing_api_key: "The Gemini API key must be configured on the server.",
  unavailable: "The AI service is temporarily unavailable. Try again in a moment.",
  invalid_response: "The AI service returned an unusable response. Try again.",
  unreadable: "This screenshot could not be read. Try a clearer image, or paste the message text.",
  empty: "Paste a message or add a screenshot before running a check.",
  too_short: "That is too short to judge. Paste the full message, including any link.",
  too_long: "That message is over 4,000 characters. Paste only the suspicious text.",
  invalid_image: "Use a PNG, JPG, or WEBP image.",
  too_large: "That image is larger than 5 MB.",
  invalid_request: "The analysis request could not be read.",
}

function json(body, status = 200) {
  return Response.json(body, { status })
}

function fail(code, status) {
  return json({ error: { code, message: MESSAGES[code] || MESSAGES.unavailable } }, status)
}

function mimeFromBytes(bytes) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png"
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg"
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp"
  }
  return ""
}

function readImage(image) {
  if (!image || typeof image !== "object") return null
  const declared = image.mimeType === "image/jpg" ? "image/jpeg" : image.mimeType
  if (!TYPES.has(declared) || typeof image.data !== "string") {
    throw Object.assign(new Error("invalid_image"), { code: "invalid_image" })
  }
  const compact = image.data.replace(/\s/g, "")
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) {
    throw Object.assign(new Error("invalid_image"), { code: "invalid_image" })
  }
  const bytes = Buffer.from(compact, "base64")
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error("too_large"), { code: "too_large" })
  }
  const actual = mimeFromBytes(bytes)
  if (!actual || actual !== declared) {
    throw Object.assign(new Error("invalid_image"), { code: "invalid_image" })
  }
  return { mimeType: actual, data: compact }
}

export function health(env) {
  return {
    configured: Boolean(env.GEMINI_API_KEY),
    model: env.GEMINI_MODEL || DEFAULT_MODEL,
  }
}

export async function handleAnalyze(request, env, deps = {}) {
  if (request.method === "GET") return json(health(env))
  if (request.method !== "POST") return fail("invalid_request", 405)

  let body
  try {
    body = await request.json()
  } catch {
    return fail("invalid_request", 400)
  }

  try {
    const text = typeof body?.text === "string" ? body.text.trim() : ""
    const image = body?.image ? readImage(body.image) : null
    if (!text && !image) return fail("empty", 400)
    if (text && text.length < 12 && !image) return fail("too_short", 400)
    if (text.length > MAX_TEXT) return fail("too_long", 400)
    if (!env.GEMINI_API_KEY) return fail("missing_api_key", 503)

    const useImage = Boolean(image) && text.length < 12
    const complete = deps.complete || callGemini
    let raw
    try {
      raw = await complete({
        apiKey: env.GEMINI_API_KEY,
        model: env.GEMINI_MODEL || DEFAULT_MODEL,
        text: useImage ? "" : text,
        image: useImage ? image : null,
      })
    } catch (error) {
      const code = error?.code === "invalid_response" ? "invalid_response" : "unavailable"
      return fail(code, 502)
    }

    try {
      const result = validateAnalysisResult(raw, useImage ? "" : text, { fromImage: useImage })
      return json(result)
    } catch (error) {
      if (error instanceof ResultError) return fail(error.code, 422)
      return fail("invalid_response", 502)
    }
  } catch (error) {
    const code = MESSAGES[error?.code] ? error.code : "invalid_request"
    const status = code === "too_large" ? 413 : 400
    return fail(code, status)
  }
}
