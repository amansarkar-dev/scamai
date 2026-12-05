import { handleAnalyze } from "./handleAnalyze.js"

const MAX_BODY = 8 * 1024 * 1024

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on("data", (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("too_large"), { code: "too_large" }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on("end", () => resolve(Buffer.concat(chunks)))
    req.on("error", reject)
  })
}

async function send(res, response) {
  res.statusCode = response.status
  response.headers.forEach((value, key) => {
    res.setHeader(key, value)
  })
  res.end(Buffer.from(await response.arrayBuffer()))
}

export function attachApi(middlewares, env) {
  middlewares.use("/api/analyze", async (req, res) => {
    try {
      const url = `http://127.0.0.1${req.url || "/api/analyze"}`
      const request =
        req.method === "GET"
          ? new Request(url, { method: "GET" })
          : new Request(url, {
              method: req.method,
              headers: { "content-type": req.headers["content-type"] || "application/json" },
              body: req.method === "POST" ? await readBody(req) : undefined,
            })
      const response = await handleAnalyze(request, {
        GEMINI_API_KEY: env.GEMINI_API_KEY || "",
        GEMINI_MODEL: env.GEMINI_MODEL || "",
      })
      await send(res, response)
    } catch (error) {
      const tooLarge = error?.code === "too_large"
      res.statusCode = tooLarge ? 413 : 500
      res.setHeader("content-type", "application/json")
      res.end(
        JSON.stringify({
          error: {
            code: tooLarge ? "too_large" : "unavailable",
            message: tooLarge
              ? "That image is larger than 5 MB."
              : "The AI service is temporarily unavailable. Try again in a moment.",
          },
        }),
      )
    }
  })
}
