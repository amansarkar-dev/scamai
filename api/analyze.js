import { handleAnalyze } from "../server/handleAnalyze.js"

function serverEnv() {
  return {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
    GEMINI_MODEL: process.env.GEMINI_MODEL || "",
  }
}

export function GET(request) {
  return handleAnalyze(request, serverEnv())
}

export function POST(request) {
  return handleAnalyze(request, serverEnv())
}
