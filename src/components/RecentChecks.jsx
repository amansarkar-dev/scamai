import { Trash2 } from "lucide-react"
import { RISK_LEVELS } from "../data/riskLevels.js"

const TONE = {
  low: "text-[#22C55E]",
  medium: "text-[#EAB308]",
  high: "text-[#F97316]",
  critical: "text-[#EF4444]",
}

function formatWhen(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function RecentChecks({ entries, onOpen, onDelete, onClear }) {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">History</p>
          <h1 className="mt-2 font-display text-4xl text-cream">Recent checks</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate">
            A short preview and the findings stay on this device. The full message is not saved.
          </p>
        </div>
        {entries.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-medium text-slate transition-colors hover:text-cream"
          >
            Clear history
          </button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-white/10 bg-card px-4 py-8 text-sm text-slate">
          No checks yet. Analyze a message and it will appear here after you refresh.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-card">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 px-4 py-4">
              <button type="button" onClick={() => onOpen(entry)} className="min-w-0 flex-1 text-left">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={`text-xs font-semibold ${TONE[entry.riskLevel]}`}>
                    {RISK_LEVELS[entry.riskLevel]?.label ?? entry.riskLevel} risk
                  </span>
                  <span className="text-xs text-slate">{formatWhen(entry.createdAt)}</span>
                </span>
                <span className="mt-1 block truncate text-sm text-cream">{entry.preview}</span>
              </button>
              <button
                type="button"
                aria-label="Delete this check"
                onClick={() => onDelete(entry.id)}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate transition duration-200 hover:border-gold/40 hover:text-cream"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
