import assert from "node:assert/strict"
import test from "node:test"
import { handleAnalyze } from "./handleAnalyze.js"
import { validateAnalysisResult } from "./validateResult.js"

const KYC =
  "URGENT: Your bank account will be blocked within 2 hours. Verify KYC immediately at http://example-suspicious-domain.xyz. Share the OTP with our officer."
const ARREST =
  "Your Aadhaar has been linked to an illegal transaction. You are under investigation. Stay on the video call and do not inform anyone."
const JOB =
  "Congratulations! You have been selected for a remote job. Pay ₹1,999 registration charges to receive your offer letter."
const NORMAL = "Hey, are we meeting at the library tomorrow at 10 AM?"
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

function post(body) {
  return new Request("http://127.0.0.1/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
}

function modelFor(text, threats, links = [], level = "HIGH", score = 82) {
  return {
    riskLevel: level,
    riskScore: score,
    verdict: "Pause before you act on this message.",
    summary: "The judgment uses only phrases that appear in the message.",
    detectedThreats: threats,
    suspiciousLinks: links,
    recommendedActions: ["Pause before you click or pay.", "Confirm it through an official channel."],
    extractedText: null,
  }
}

test("drops evidence that is not in the message", () => {
  const result = validateAnalysisResult(
    modelFor(NORMAL, [
      {
        type: "Urgency",
        title: "Artificial urgency",
        evidence: "Your account will be blocked",
        explanation: "This phrase is not in the message.",
        severity: "HIGH",
      },
    ]),
    NORMAL,
  )
  assert.equal(result.detectedThreats.length, 0)
  assert.equal(result.riskLevel, "LOW")
})

test("keeps a quoted bank, link, and OTP finding", () => {
  const result = validateAnalysisResult(
    modelFor(
      KYC,
      [
        {
          type: "Urgency",
          title: "Artificial urgency",
          evidence: "blocked within 2 hours",
          explanation: "The deadline pushes a fast decision.",
          severity: "HIGH",
        },
        {
          type: "OTP or PIN request",
          title: "OTP request",
          evidence: "Share the OTP",
          explanation: "A real bank does not ask you to share an OTP.",
          severity: "CRITICAL",
        },
      ],
      [{ url: "http://example-suspicious-domain.xyz", reason: "The link is not an official bank domain." }],
      "CRITICAL",
      90,
    ),
    KYC,
  )
  assert.equal(result.detectedThreats.length, 2)
  assert.equal(result.suspiciousLinks.length, 1)
  assert.equal(result.riskLevel, "CRITICAL")
})

test("keeps arrest and secrecy quotes", () => {
  const result = validateAnalysisResult(
    modelFor(ARREST, [
      {
        type: "Digital arrest",
        title: "Investigation threat",
        evidence: "You are under investigation",
        explanation: "The message uses official-sounding pressure.",
        severity: "HIGH",
      },
      {
        type: "Secrecy",
        title: "Isolation",
        evidence: "do not inform anyone",
        explanation: "It asks you to stay isolated.",
        severity: "HIGH",
      },
    ]),
    ARREST,
  )
  assert.deepEqual(
    result.detectedThreats.map((item) => item.type),
    ["Digital arrest", "Secrecy"],
  )
})

test("keeps an advance-payment quote", () => {
  const result = validateAnalysisResult(
    modelFor(JOB, [
      {
        type: "Fake job offer",
        title: "Registration fee",
        evidence: "Pay ₹1,999 registration charges",
        explanation: "A real offer does not start with a payment.",
        severity: "HIGH",
      },
    ]),
    JOB,
  )
  assert.equal(result.detectedThreats[0].type, "Fake job offer")
})

test("missing API key does not call the model", async () => {
  let called = false
  const response = await handleAnalyze(post({ text: KYC }), { GEMINI_API_KEY: "" }, {
    complete: () => {
      called = true
    },
  })
  assert.equal(response.status, 503)
  assert.equal((await response.json()).error.code, "missing_api_key")
  assert.equal(called, false)
})

test("empty, invalid, and oversized requests fail before the model", async () => {
  const env = { GEMINI_API_KEY: "test-key" }
  const complete = () => {
    throw new Error("should not run")
  }
  assert.equal((await handleAnalyze(post({ text: "" }), env, { complete })).status, 400)
  assert.equal((await handleAnalyze(post({ text: "too short" }), env, { complete })).status, 400)
  const invalid = await handleAnalyze(
    post({ image: { mimeType: "image/png", data: "not-an-image" } }),
    env,
    { complete },
  )
  assert.equal(invalid.status, 400)
  const oversized = await handleAnalyze(
    post({ image: { mimeType: "image/png", data: Buffer.alloc(5 * 1024 * 1024 + 10).toString("base64") } }),
    env,
    { complete },
  )
  assert.equal(oversized.status, 413)
})

test("a screenshot returns extracted text from the model", async () => {
  const response = await handleAnalyze(
    post({ image: { mimeType: "image/png", data: PNG } }),
    { GEMINI_API_KEY: "test-key" },
    {
      complete: async () => ({
        riskLevel: "CRITICAL",
        riskScore: 91,
        verdict: "Pause before you act on this message.",
        summary: "The image contains a bank KYC demand.",
        extractedText: KYC,
        detectedThreats: [
          {
            type: "OTP or PIN request",
            title: "OTP request",
            evidence: "Share the OTP",
            explanation: "The screenshot asks for a one-time code.",
            severity: "CRITICAL",
          },
        ],
        suspiciousLinks: [],
        recommendedActions: ["Do not share the OTP."],
      }),
    },
  )
  const body = await response.json()
  assert.equal(response.status, 200)
  assert.equal(body.extractedText, KYC)
  assert.equal(body.detectedThreats[0].evidence, "Share the OTP")
})

test("an unreadable screenshot is reported instead of guessed text", async () => {
  const response = await handleAnalyze(
    post({ image: { mimeType: "image/png", data: PNG } }),
    { GEMINI_API_KEY: "test-key" },
    { complete: async () => ({ extractedText: null, detectedThreats: [] }) },
  )
  assert.equal(response.status, 422)
  assert.equal((await response.json()).error.code, "unreadable")
})

test("a model failure stays generic", async () => {
  const response = await handleAnalyze(post({ text: NORMAL }), { GEMINI_API_KEY: "test-key" }, {
    complete: async () => {
      throw new Error("secret key leaked in this stack")
    },
  })
  const body = await response.json()
  assert.equal(response.status, 502)
  assert.equal(body.error.code, "unavailable")
  assert.equal(JSON.stringify(body).includes("secret"), false)
})

test("health reports configuration without the key", async () => {
  const response = await handleAnalyze(new Request("http://127.0.0.1/api/analyze"), {
    GEMINI_API_KEY: "hidden-value",
    GEMINI_MODEL: "gemini-3.8-flash",
  })
  const body = await response.json()
  assert.equal(body.configured, true)
  assert.equal(body.model, "gemini-3.8-flash")
  assert.equal(JSON.stringify(body).includes("hidden-value"), false)
})
