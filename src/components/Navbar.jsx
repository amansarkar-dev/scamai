import { Menu, X } from "lucide-react"
import { useState } from "react"
import { Logo } from "./Logo.jsx"

const LINKS = [
  { id: "analyze", label: "Analyze" },
  { id: "how", label: "How it works" },
  { id: "history", label: "Recent checks" },
  { id: "about", label: "About" },
]

export function Navbar({ current, onNavigate }) {
  const [open, setOpen] = useState(false)

  function choose(id) {
    setOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <button type="button" className="rounded-lg" onClick={() => choose("home")}>
          <Logo />
        </button>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => choose(link.id)}
              className={`text-sm transition-colors duration-200 ${
                current === link.id ? "text-cream" : "text-slate hover:text-cream"
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 text-cream transition duration-200 hover:border-gold/40 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out md:hidden ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <nav
          id="mobile-nav"
          className="overflow-hidden"
          aria-label="Mobile"
          aria-hidden={!open}
          inert={open ? undefined : true}
        >
          <div className="space-y-1 border-t border-white/10 px-4 py-3">
            {LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => choose(link.id)}
                className="block w-full rounded-xl px-3 py-3 text-left text-sm text-cream transition-colors duration-200 hover:bg-white/[0.04]"
              >
                {link.label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
