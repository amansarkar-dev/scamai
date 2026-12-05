export const RISK_LEVELS = {
  low: {
    label: "Low",
    summary: "Few common scam signs",
  },
  medium: {
    label: "Medium",
    summary: "Some warning signs",
  },
  high: {
    label: "High",
    summary: "Several scam patterns at once",
  },
  critical: {
    label: "Critical",
    summary: "Strong signs of a scam",
  },
}

export function levelFromScore(score) {
  if (score >= 72) return "critical"
  if (score >= 46) return "high"
  if (score >= 20) return "medium"
  return "low"
}
