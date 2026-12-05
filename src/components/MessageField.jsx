const MAX_LENGTH = 4000

export function MessageField({ value = "", onChange, disabled, extracted = false }) {
  return (
    <div>
      {extracted ? (
        <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          Text extracted from screenshot
        </p>
      ) : null}
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor="message" className="text-sm font-medium text-cream">
          Suspicious message
        </label>
        <span className="text-xs text-slate tabular-nums">
          {value.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
        </span>
      </div>
      <textarea
        id="message"
        value={value}
        maxLength={MAX_LENGTH}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste an SMS, WhatsApp message, or suspicious email here..."
        className="h-[200px] w-full resize-none rounded-xl border border-white/10 bg-ink px-3.5 py-3 text-base leading-6 text-cream transition duration-200 outline-none placeholder:text-slate/70 focus:border-gold/70 disabled:opacity-60"
      />
    </div>
  )
}
