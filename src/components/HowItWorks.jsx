import { ClipboardPaste, ScanSearch, ShieldCheck } from "lucide-react"

const STEPS = [
  {
    number: "01",
    title: "Paste the message",
    text: "Paste the SMS or WhatsApp text, or add a screenshot of the message.",
    icon: ClipboardPaste,
  },
  {
    number: "02",
    title: "Spot the warning signs",
    text: "The check looks for pressure, fake authority, odd links, and requests for codes.",
    icon: ScanSearch,
  },
  {
    number: "03",
    title: "Decide safely",
    text: "Read why each sign matters, then follow the next step before you click or pay.",
    icon: ShieldCheck,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <h2 className="font-display text-3xl text-cream">How a check works</h2>
      <ol className="mt-5 grid gap-3 sm:grid-cols-3">
        {STEPS.map((step) => {
          const Icon = step.icon
          return (
            <li key={step.number} className="rounded-2xl border border-white/10 bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="font-display text-xl text-gold">{step.number}</span>
              </div>
              <p className="mt-4 text-sm font-semibold text-cream">{step.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-slate">{step.text}</p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
