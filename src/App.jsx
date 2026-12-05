import { useEffect, useRef, useState } from "react"
import { About } from "./components/About.jsx"
import { AnalysisPanel } from "./components/AnalysisPanel.jsx"
import { Analyzer } from "./components/Analyzer.jsx"
import { FinalCta } from "./components/FinalCta.jsx"
import { Footer } from "./components/Footer.jsx"
import { Hero } from "./components/Hero.jsx"
import { HowItWorks } from "./components/HowItWorks.jsx"
import { Navbar } from "./components/Navbar.jsx"
import { RecentChecks } from "./components/RecentChecks.jsx"
import { ScamTypes } from "./components/ScamTypes.jsx"
import { useWorkspace } from "./hooks/useWorkspace.js"

export default function App() {
  const [view, setView] = useState("home")
  const workspace = useWorkspace()
  const pendingScroll = useRef(null)

  useEffect(() => {
    if (view !== "home" || !pendingScroll.current) return
    const id = pendingScroll.current
    pendingScroll.current = null
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [view])

  function onNavigate(id) {
    if (id === "home") {
      setView("home")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    if (id === "how") {
      if (view === "home") {
        document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      pendingScroll.current = "how-it-works"
      setView("home")
      return
    }
    setView(id === "history" ? "history" : id)
    window.scrollTo({ top: 0 })
  }

  async function onAnalyze() {
    const outcome = await workspace.analyze()
    if (outcome.ok) {
      setView("results")
      window.scrollTo({ top: 0 })
    }
  }

  function analyzeAnother() {
    workspace.clearDraft()
    setView("analyze")
    window.scrollTo({ top: 0 })
  }

  const navCurrent = view === "results" ? "analyze" : view

  return (
    <div className="min-h-screen bg-ink text-cream">
      <Navbar current={navCurrent} onNavigate={onNavigate} />
      <main>
        {view === "home" ? (
          <>
            <Hero onAnalyze={() => onNavigate("analyze")} onHow={() => onNavigate("how")} />
            <HowItWorks />
            <ScamTypes />
            <FinalCta onAnalyze={() => onNavigate("analyze")} />
          </>
        ) : null}
        {view === "analyze" ? (
          <Analyzer
            draft={workspace.draft}
            onDraft={workspace.setDraft}
            screenshot={workspace.screenshot}
            uploadError={workspace.uploadError}
            onUploadError={workspace.setUploadError}
            onSelectScreenshot={workspace.selectScreenshot}
            onClearScreenshot={workspace.clearScreenshot}
            onClear={workspace.clearDraft}
            onAnalyze={onAnalyze}
            onSample={workspace.applySample}
            busy={workspace.busy}
            phase={workspace.phase}
            extracted={workspace.extracted}
            engine={workspace.engine}
            error={workspace.status === "error" ? workspace.error : ""}
            errorCode={workspace.errorCode}
          />
        ) : null}
        {view === "results" ? (
          <AnalysisPanel
            result={workspace.result}
            message={workspace.fromHistory ? "" : workspace.checkedText}
            busy={workspace.busy}
            onAnother={analyzeAnother}
          />
        ) : null}
        {view === "history" ? (
          <RecentChecks
            entries={workspace.history}
            onOpen={(entry) => {
              workspace.openHistory(entry)
              setView("results")
              window.scrollTo({ top: 0 })
            }}
            onDelete={workspace.removeHistory}
            onClear={workspace.removeAllHistory}
          />
        ) : null}
        {view === "about" ? <About /> : null}
      </main>
      <Footer onNavigate={onNavigate} />
    </div>
  )
}
