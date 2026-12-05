import { SAMPLES } from "../data/samples.js"
import { Button } from "./Button.jsx"
import { MessageField } from "./MessageField.jsx"
import { PrivacyNotice } from "./PrivacyNotice.jsx"
import { ScreenshotUpload } from "./ScreenshotUpload.jsx"

export function Analyzer({
  draft,
  onDraft,
  screenshot,
  uploadError,
  onUploadError,
  onSelectScreenshot,
  onClearScreenshot,
  onClear,
  onAnalyze,
  onSample,
  busy,
  phase,
  extracted,
  engine,
  error,
  errorCode,
}) {
  const statusCopy = {
    checking: ["Checking the service", "Looking for the server-side Gemini configuration."],
    ready: ["Gemini", "Message and screenshot analysis is available."],
    missing: ["API key needed", "Set GEMINI_API_KEY on the server."],
    unavailable: ["AI service unavailable", "The analysis service could not be reached."],
  }
  const [statusTitle, statusDetail] = statusCopy[engine] || statusCopy.checking
  const canRetry = ["unavailable", "invalid_response", "unreadable", "missing_api_key"].includes(errorCode)
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
            Message analysis
          </p>
          <h1 className="mt-2 font-display text-4xl text-cream">Check a suspicious message.</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate">
            Paste a message or upload a screenshot. We'll help you understand the warning signs.
          </p>
        </div>
        <div className="rounded-full border border-white/10 bg-panel px-3 py-2">
          <p className="flex items-center gap-2 text-xs font-medium text-cream">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
            {statusTitle}
          </p>
          <p className="mt-0.5 pl-3.5 text-[11px] text-slate">{statusDetail}</p>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.85fr)_minmax(260px,1fr)]">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onAnalyze()
          }}
          className="rounded-2xl border border-white/10 bg-card p-4 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.85)] sm:p-5"
        >
          <MessageField value={draft} onChange={onDraft} disabled={busy} extracted={extracted} />
          <div className="mt-4">
            <ScreenshotUpload
              fileName={screenshot?.name ?? ""}
              previewUrl={screenshot?.url ?? ""}
              onSelect={onSelectScreenshot}
              onClear={onClearScreenshot}
              onError={onUploadError}
              disabled={busy}
            />
          </div>
          {uploadError ? (
            <p className="mt-3 text-sm text-[#EF4444]" role="alert">
              {uploadError}
            </p>
          ) : null}
          {error ? (
            <div className="mt-3 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2" role="alert">
              <p className="text-sm text-cream">{error}</p>
              {canRetry ? (
                <button
                  type="button"
                  onClick={onAnalyze}
                  className="mt-2 text-sm font-medium text-gold"
                >
                  Try again
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" disabled={busy} className="w-full sm:w-auto">
              {busy
                ? phase === "reading"
                  ? "Reading your screenshot..."
                  : "Analyzing your message..."
                : "Analyze Message"}
            </Button>
            <Button variant="secondary" onClick={onClear} disabled={busy} className="w-full sm:w-auto">
              Clear
            </Button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-panel p-4">
            <h2 className="text-sm font-semibold text-cream">Try a sample message</h2>
            <ul className="mt-3 space-y-2">
              {SAMPLES.map((sample) => (
                <li key={sample.id}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSample(sample.text)}
                    className="w-full rounded-xl border border-white/10 bg-card px-3 py-2.5 text-left text-sm text-cream transition duration-200 hover:border-gold/40 disabled:opacity-50"
                  >
                    {sample.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <PrivacyNotice />
        </div>
      </div>
    </section>
  )
}
