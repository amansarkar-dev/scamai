import { RISK_LEVELS } from "../data/riskLevels.js"

export function buildReport(result, preview = "") {
  const level = RISK_LEVELS[result.riskLevel]?.label ?? result.riskLevel
  const lines = [
    "ScamShield check",
    result.source === "gemini"
      ? "Engine: Gemini. The score is a judgment from quoted wording, not a scientific probability."
      : "Engine: local pattern rules. A live model is not connected.",
    "",
    `Risk: ${level} (${result.score}/100)`,
    result.verdict,
    "",
  ]

  if (preview) {
    lines.push("Message preview:", preview, "")
  }

  lines.push("What looks suspicious:")
  if (result.tactics.length === 0) {
    lines.push("No common scam patterns were found.")
  } else {
    for (const tactic of result.tactics) {
      lines.push(`- ${tactic.title}`)
      if (tactic.evidence) lines.push(`  Evidence: "${tactic.evidence}"`)
      lines.push(`  Why it matters: ${tactic.detail}`)
    }
  }

  lines.push("", "What to do:")
  result.actions.forEach((action, index) => {
    lines.push(`${index + 1}. ${action}`)
  })
  lines.push("", "This check cannot prove a message is safe or fraudulent.")
  return lines.join("\n")
}
