import { buildPreview } from "../services/analyzeMessage.js"
import { HERO_MESSAGE } from "../data/samples.js"
import { RISK_LEVELS } from "../data/riskLevels.js"
import { Button } from "./Button.jsx"

const preview = buildPreview(HERO_MESSAGE)
const tone = {
  low: "text-[#22C55E]",
  medium: "text-[#EAB308]",
  high: "text-[#F97316]",
  critical: "text-[#EF4444]",
}
const bar = {
  low: "bg-[#22C55E]",
  medium: "bg-[#EAB308]",
  high: "bg-[#F97316]",
  critical: "bg-[#EF4444]",
}

export function Hero({ onAnalyze, onHow }) {
  const level = RISK_LEVELS[preview.riskLevel]

  return (
    <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pt-12 pb-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-16">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
          For everyday messages
        </p>
        <h1 className="mt-3 max-w-xl font-display text-[2.5rem] leading-[1.12] text-cream sm:text-5xl">
          Think before you trust.
        </h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-slate">
          Scam messages are designed to make you click, pay, or share personal
          information before you have time to think. ScamShield helps you recognize
          the warning signs before it's too late.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="w-full sm:w-auto" onClick={onAnalyze}>
            Check a message
          </Button>
          <Button variant="secondary" className="w-full sm:w-auto" onClick={onHow}>
            See how it works
          </Button>
        </div>
        <p className="mt-4 text-sm text-slate">No account required. Your privacy matters.</p>
      </div>

      <article className="rounded-2xl border border-white/10 bg-card p-4 shadow-[0_18px_50px_-32px_rgba(0,0,0,0.9)] sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-slate uppercase">
            Example check
          </p>
          <span className={`text-xs font-semibold ${tone[preview.riskLevel]}`}>
            {level.label} risk
          </span>
        </div>
        <p className="mt-3 rounded-xl border border-white/10 bg-ink px-3 py-3 text-sm leading-6 text-cream">
          {HERO_MESSAGE}
        </p>
        <div className="mt-4">
          <div className="mb-2 flex items-baseline justify-between text-xs text-slate">
            <span>Pattern score</span>
            <span className="tabular-nums text-cream">{preview.score}/100</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${bar[preview.riskLevel]}`}
              style={{ width: `${preview.score}%` }}
            />
          </div>
        </div>
        <ul className="mt-4 space-y-2">
          {preview.tactics.slice(0, 3).map((tactic) => (
            <li key={tactic.id} className="border-l-2 border-gold/70 pl-3">
              <p className="text-sm font-medium text-cream">{tactic.title}</p>
              {tactic.evidence ? (
                <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate">“{tactic.evidence}”</p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] tracking-wide text-slate uppercase">
          Rule-based preview · not a live model
        </p>
      </article>
    </section>
  )
}
