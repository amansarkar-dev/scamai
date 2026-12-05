import {
  AlertTriangle,
  Briefcase,
  Building2,
  Check,
  Clock,
  Copy,
  EyeOff,
  Gift,
  KeyRound,
  Link2,
  Loader2,
  Package,
  ShieldAlert,
  Wallet,
} from "lucide-react"
import { useState } from "react"
import { RISK_LEVELS } from "../data/riskLevels.js"
import { buildReport } from "../utils/report.js"
import { Button } from "./Button.jsx"

const TONE = {
  low: { text: "text-[#22C55E]", bar: "bg-[#22C55E]", chip: "bg-[#22C55E]/10 text-[#22C55E] ring-[#22C55E]/30" },
  medium: { text: "text-[#EAB308]", bar: "bg-[#EAB308]", chip: "bg-[#EAB308]/10 text-[#EAB308] ring-[#EAB308]/30" },
  high: { text: "text-[#F97316]", bar: "bg-[#F97316]", chip: "bg-[#F97316]/10 text-[#F97316] ring-[#F97316]/30" },
  critical: { text: "text-[#EF4444]", bar: "bg-[#EF4444]", chip: "bg-[#EF4444]/10 text-[#EF4444] ring-[#EF4444]/35" },
}

const ICONS = {
  urgency: Clock,
  impersonation: Building2,
  threat: ShieldAlert,
  otp: KeyRound,
  secrecy: EyeOff,
  payment: Wallet,
  prize: Gift,
  delivery: Package,
  link: Link2,
  job: Briefcase,
}

export function AnalysisPanel({ result, message, busy, onAnother }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState("")

  if (busy) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-[1200px] flex-col justify-center px-4 py-16 sm:px-6">
        <Loader2 className="size-5 animate-spin text-gold motion-reduce:animate-none" />
        <p className="mt-4 text-sm font-medium text-cream">Checking the wording</p>
        <p className="mt-1 max-w-md text-sm leading-6 text-slate">
          Looking for pressure, impersonation, risky links, and requests for a code.
        </p>
      </section>
    )
  }

  if (!result) return null

  const tone = TONE[result.riskLevel]
  const level = RISK_LEVELS[result.riskLevel]
  const preview = message || result.preview || ""

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(buildReport(result, preview))
      setCopyError("")
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      setCopyError("Could not copy the report from this browser.")
    }
  }

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-slate uppercase">
        Analysis completed
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`font-display text-4xl sm:text-5xl ${tone.text}`}>{level.label} risk</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-cream">{result.verdict}</p>
        </div>
        <p className="text-sm text-slate tabular-nums">
          {result.source === "gemini" ? "Judgment score" : "Pattern score"}{" "}
          <span className="font-semibold text-cream">{result.score}</span>/100
        </p>
      </div>
      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"
        role="meter"
        aria-valuenow={result.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Pattern score"
      >
        <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${result.score}%` }} />
      </div>
      {result.explanation ? (
        <p className="mt-4 max-w-3xl text-sm leading-6 text-slate">{result.explanation}</p>
      ) : null}
      <p className="mt-2 text-xs text-slate">
        {result.source === "gemini"
          ? "A model judgment from wording that could be quoted. It is not a scientific probability, and it cannot prove a message is safe or fraudulent."
          : "Score from local pattern rules, not a live model. It cannot prove a message is safe or fraudulent."}
      </p>

      <div className="mt-8 grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.9fr)]">
        <div className="order-2 lg:order-1">
          <h2 className="text-sm font-semibold text-cream">What looks suspicious?</h2>
          {result.tactics.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-white/10 bg-card px-4 py-4 text-sm leading-6 text-slate">
              No common scam patterns were found in the wording. That is not proof the message is genuine.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {result.tactics.map((tactic, index) => {
                const Icon = ICONS[tactic.id] || AlertTriangle
                return (
                  <li key={`${tactic.title}-${index}`} className="rounded-2xl border border-white/10 bg-card p-4">
                    <div className="flex items-center gap-2">
                      <Icon className={`size-4 ${tone.text}`} aria-hidden="true" />
                      <h3 className="text-sm font-semibold text-cream">{tactic.title}</h3>
                    </div>
                    {tactic.evidence ? (
                      <p className="mt-3 text-sm leading-6 text-cream">
                        <span className="text-slate">Evidence · </span>“{tactic.evidence}”
                      </p>
                    ) : null}
                    <p className="mt-2 text-sm leading-6 text-slate">{tactic.detail}</p>
                  </li>
                )
              })}
            </ul>
          )}
          {result.links?.length ? (
            <div className="mt-4">
              <h2 className="text-sm font-semibold text-cream">Links to treat carefully</h2>
              <ul className="mt-3 space-y-3">
                {result.links.map((link) => (
                  <li key={link.url} className="rounded-2xl border border-white/10 bg-card p-4">
                    <p className="text-sm break-all text-cream">{link.url}</p>
                    <p className="mt-2 text-sm leading-6 text-slate">{link.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {preview ? (
            <p className="mt-4 text-xs leading-5 text-slate">
              {message ? "Checked text stays in this session only." : `Saved preview: ${preview}`}
            </p>
          ) : null}
        </div>

        <aside className="order-1 rounded-2xl border border-gold/25 bg-panel p-4 lg:order-2 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold text-cream">What should you do now?</h2>
          <ol className="mt-3 space-y-3">
            {result.actions.map((action, index) => (
              <li key={action} className="flex gap-3 text-sm leading-6 text-cream">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[11px] font-semibold text-gold">
                  {index + 1}
                </span>
                <span>{action}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-col gap-2">
            <Button className="w-full" onClick={onAnother}>
              Analyze another message
            </Button>
            <Button variant="secondary" className="w-full" onClick={copyReport}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Report copied" : "Copy safety report"}
            </Button>
          </div>
          {copyError ? <p className="mt-2 text-xs text-[#EF4444]">{copyError}</p> : null}
        </aside>
      </div>
    </section>
  )
}
