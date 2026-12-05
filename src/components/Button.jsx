const VARIANTS = {
  primary:
    "bg-gold text-[#1a1406] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-[#f8d36a] disabled:hover:bg-gold",
  secondary:
    "border border-white/10 bg-transparent text-cream hover:border-gold/40 hover:bg-white/[0.03]",
  quiet: "text-slate hover:text-cream",
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
