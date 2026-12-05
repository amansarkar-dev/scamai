import { GoogleGenAI } from "@google/genai"
import { SYSTEM_INSTRUCTION, buildUserPrompt } from "./prompt.js"

export const DEFAULT_MODEL = "gemini-3.8-flash"

function parseModelJson(text) {
  const trimmed = String(text || "").trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const body = fenced ? fenced[1].trim() : trimmed
  return JSON.parse(body)
}

export async function callGemini({ apiKey, model, text, image }) {
  const ai = new GoogleGenAI({ apiKey })
  const parts = []
  if (image) {
    parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } })
  }
  const prompt = buildUserPrompt({ hasText: Boolean(text), hasImage: Boolean(image) })
  const marked = text ? `${prompt}\n\n--- MESSAGE START ---\n${text}\n--- MESSAGE END ---` : prompt
  parts.push({ text: marked })

  const response = await ai.models.generateContent({
    model: model || DEFAULT_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  })

  if (!response.text) {
    throw Object.assign(new Error("empty_model_response"), { code: "unavailable" })
  }
  try {
    return parseModelJson(response.text)
  } catch {
    throw Object.assign(new Error("invalid_model_json"), { code: "invalid_response" })
  }
}
