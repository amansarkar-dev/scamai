import { useEffect, useRef, useState } from "react"
import { AnalysisError, analyzeMessage, checkEngine, validateAnalysisInput } from "../services/analyzeMessage.js"
import { clearChecks, deleteCheck, loadChecks, saveCheck } from "../utils/history.js"

export function useWorkspace() {
  const [draft, setDraftState] = useState("")
  const [screenshot, setScreenshot] = useState(null)
  const [uploadError, setUploadError] = useState("")
  const [status, setStatus] = useState("idle")
  const [error, setError] = useState("")
  const [result, setResult] = useState(null)
  const [checkedText, setCheckedText] = useState("")
  const [fromHistory, setFromHistory] = useState(false)
  const [history, setHistory] = useState(() => loadChecks())
  const [phase, setPhase] = useState("analyzing")
  const [extracted, setExtracted] = useState(false)
  const [engine, setEngine] = useState("checking")
  const [errorCode, setErrorCode] = useState("")
  const running = useRef(false)

  useEffect(() => {
    let cancel = false
    checkEngine().then((next) => {
      if (!cancel) setEngine(next)
    })
    return () => {
      cancel = true
    }
  }, [])

  function replaceScreenshot(next) {
    setScreenshot((current) => {
      if (current?.url && current.url !== next?.url) URL.revokeObjectURL(current.url)
      return next
    })
  }

  function setDraft(value) {
    setDraftState(value)
    setError("")
    setErrorCode("")
    setStatus((current) => (current === "error" ? "idle" : current))
  }

  function applySample(value) {
    setDraft(value)
    setExtracted(false)
  }

  function selectScreenshot(file) {
    setUploadError("")
    setExtracted(false)
    replaceScreenshot({ name: file.name, url: URL.createObjectURL(file), file })
  }

  function clearScreenshot() {
    replaceScreenshot(null)
    setUploadError("")
  }

  function clearDraft() {
    setDraftState("")
    setExtracted(false)
    clearScreenshot()
    setError("")
    setErrorCode("")
    setStatus("idle")
  }

  async function analyze() {
    if (running.current) return { ok: false }
    const sendImage = Boolean(screenshot?.file) && !extracted

    let prepared = ""
    try {
      prepared = validateAnalysisInput({ text: draft, hasScreenshot: sendImage })
    } catch (caught) {
      setStatus("error")
      setErrorCode(caught instanceof AnalysisError ? caught.code : "unavailable")
      setError(
        caught instanceof AnalysisError
          ? caught.message
          : "Something went wrong while checking this message. Try again.",
      )
      return { ok: false }
    }

    running.current = true
    setPhase(sendImage ? "reading" : "analyzing")
    setStatus("loading")
    setError("")
    setErrorCode("")
    setFromHistory(false)

    try {
      const next = await analyzeMessage({ text: prepared, file: screenshot?.file, sendImage })
      const shown = next.extractedText || prepared
      if (next.extractedText) {
        setDraftState(next.extractedText)
        setExtracted(true)
      }
      const saved = saveCheck(next, shown)
      setHistory(saved.entries)
      setResult({ ...next, preview: saved.entry.preview, id: saved.entry.id })
      setCheckedText(shown)
      setStatus("ready")
      return { ok: true }
    } catch (caught) {
      setStatus("error")
      setErrorCode(caught instanceof AnalysisError ? caught.code : "unavailable")
      setError(
        caught instanceof AnalysisError
          ? caught.message
          : "The AI service is temporarily unavailable. Try again in a moment.",
      )
      return { ok: false }
    } finally {
      running.current = false
    }
  }

  function openHistory(entry) {
    setResult(entry)
    setCheckedText("")
    setFromHistory(true)
    setStatus("ready")
    setError("")
  }

  function removeHistory(id) {
    const next = deleteCheck(id)
    setHistory(next)
    if (result?.id === id) {
      setResult(null)
      setStatus("idle")
    }
  }

  function removeAllHistory() {
    setHistory(clearChecks())
    if (fromHistory) {
      setResult(null)
      setStatus("idle")
      setFromHistory(false)
    }
  }

  return {
    draft,
    setDraft,
    screenshot,
    uploadError,
    setUploadError,
    selectScreenshot,
    clearScreenshot,
    clearDraft,
    status,
    error,
    result,
    checkedText,
    fromHistory,
    history,
    analyze,
    applySample,
    phase,
    extracted,
    engine,
    errorCode,
    openHistory,
    removeHistory,
    removeAllHistory,
    busy: status === "loading",
  }
}
