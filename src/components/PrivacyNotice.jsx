import { Lock } from "lucide-react"

export function PrivacyNotice() {
  return (
    <aside className="rounded-2xl border border-white/10 bg-card p-4">
      <div className="flex items-center gap-2 text-gold">
        <Lock className="size-4" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-cream">Your safety comes first</h3>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate">
        A check sends the message or screenshot to the server so Gemini can read it. The server
        does not store it. Recent checks keep a short preview and the findings on this device.
        Do not paste passwords, OTPs, card numbers, or ID numbers.
      </p>
    </aside>
  )
}
