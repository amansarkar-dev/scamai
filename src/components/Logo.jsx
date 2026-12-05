export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 shrink-0">
        <path
          d="M16 2.6 27.2 7.1v9.2c0 6.7-4.5 11.2-11.2 13.6C9.3 27.5 4.8 23 4.8 16.3V7.1L16 2.6Z"
          fill="#F5C542"
        />
        <path
          d="M11.4 16.1 14.6 19.3 20.8 12.6"
          fill="none"
          stroke="#1A1406"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-none">
        <span className="block text-[15px] font-semibold tracking-tight text-cream">
          ScamShield
          <span className="ml-1 text-gold">AI</span>
        </span>
        <span className="mt-1 hidden text-[11px] text-slate sm:block">SMS & WhatsApp check</span>
      </span>
    </span>
  )
}
