import { Button } from "./Button.jsx"

export function FinalCta({ onAnalyze }) {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 pb-14 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/10 bg-card px-5 py-6 sm:flex-row sm:items-center sm:px-7">
        <div>
          <h2 className="font-display text-3xl text-cream">Not sure about a message?</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate">
            Paste it before you tap the link, pay the fee, or read out a code.
          </p>
        </div>
        <Button className="w-full sm:w-auto" onClick={onAnalyze}>
          Analyze a message
        </Button>
      </div>
    </section>
  )
}
