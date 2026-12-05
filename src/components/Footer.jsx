export function Footer({ onNavigate }) {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-medium text-cream">ScamShield AI · PromptWars</p>
        <div className="flex flex-wrap gap-4 text-slate">
          <button type="button" className="hover:text-cream" onClick={() => onNavigate("analyze")}>
            Analyze
          </button>
          <button type="button" className="hover:text-cream" onClick={() => onNavigate("how")}>
            How it works
          </button>
          <button type="button" className="hover:text-cream" onClick={() => onNavigate("about")}>
            About
          </button>
        </div>
      </div>
    </footer>
  )
}
