import { ImagePlus, Trash2 } from "lucide-react"
import { useState } from "react"

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/jpg"]
const MAX_BYTES = 5 * 1024 * 1024

export function ScreenshotUpload({ fileName, previewUrl, onSelect, onClear, onError, disabled }) {
  const [dragging, setDragging] = useState(false)

  function takeFile(file) {
    if (!file || disabled) return
    if (!ACCEPTED.includes(file.type)) {
      onError("Use a PNG, JPG, or WEBP image.")
      return
    }
    if (file.size > MAX_BYTES) {
      onError("That image is larger than 5 MB.")
      return
    }
    onError("")
    onSelect(file)
  }

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-medium text-cream">Screenshot</p>
        <p className="text-xs text-slate">PNG, JPG, or WEBP · 5 MB</p>
      </div>
      {previewUrl ? (
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink p-3">
          <img src={previewUrl} alt="Uploaded message screenshot" className="size-14 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-cream">{fileName}</p>
            <p className="mt-0.5 text-xs leading-5 text-slate">
              This image will be read when you analyze it. You can remove it first.
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label="Remove screenshot"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 text-slate transition duration-200 hover:border-gold/40 hover:text-cream disabled:opacity-50"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ) : (
        <label
          className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-5 text-center transition duration-200 ${
            dragging ? "border-gold/70 bg-gold/[0.04]" : "border-white/15 bg-ink hover:border-gold/40"
          } ${disabled ? "pointer-events-none opacity-60" : ""}`}
          onDragOver={(event) => {
            event.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            takeFile(event.dataTransfer.files?.[0])
          }}
        >
          <ImagePlus className="size-5 text-gold" aria-hidden="true" />
          <span className="mt-2 text-sm text-cream">Drop a screenshot here or browse</span>
          <span className="mt-1 text-xs text-slate">PNG, JPG, or WEBP, up to 5 MB</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            aria-label="Upload a screenshot"
            disabled={disabled}
            onChange={(event) => {
              takeFile(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </label>
      )}
    </div>
  )
}
