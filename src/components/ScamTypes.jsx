import { Briefcase, Landmark, Package, ShieldAlert } from "lucide-react"

const TYPES = [
  {
    title: "Bank and KYC scams",
    text: "A message claims your account will be blocked unless you verify it now.",
    icon: Landmark,
  },
  {
    title: "Digital arrest threats",
    text: "Someone pretends to be the police and demands money to stop an arrest.",
    icon: ShieldAlert,
  },
  {
    title: "Fake job offers",
    text: "An unexpected job asks for a fee before any real work begins.",
    icon: Briefcase,
  },
  {
    title: "Courier and delivery scams",
    text: "A parcel is said to be stuck until you pay a small customs charge.",
    icon: Package,
  },
]

export function ScamTypes() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <h2 className="max-w-xl font-display text-3xl text-cream">Scams don't always look suspicious.</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate">
        The wording is often ordinary. These are four patterns people in India run into on SMS and WhatsApp.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.title} className="rounded-2xl border border-white/10 bg-panel p-4">
              <Icon className="size-4 text-gold" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-cream">{item.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-slate">{item.text}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
