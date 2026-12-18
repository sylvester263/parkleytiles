import { useId, useState } from "react"
import { cn } from "@/lib/utils"

// Sizes the catalogue actually carries (inches), most common first.
export const TILE_SIZES = [
  { label: "8×8 inch", w: 8, h: 8 },
  { label: "6×6 inch", w: 6, h: 6 },
  { label: "12×12 inch", w: 12, h: 12 },
  { label: "10×10 inch", w: 10, h: 10 },
  { label: "9×9 inch", w: 9, h: 9 },
  { label: "4×4 inch", w: 4, h: 4 },
  { label: "3×3 inch", w: 3, h: 3 },
  { label: "6×12 inch", w: 6, h: 12 },
  { label: "9×12 inch", w: 9, h: 12 },
  { label: "8×4 inch", w: 8, h: 4 },
  { label: "9×3 inch", w: 9, h: 3 },
  { label: "10×5 inch", w: 10, h: 5 },
] as const

export const WASTAGE = 0.1

export function estimateTiles(lengthFt: number, widthFt: number, tileW: number, tileH: number) {
  const area = Math.max(0, lengthFt) * Math.max(0, widthFt)
  const areaWithWaste = area * (1 + WASTAGE)
  const tileSqFt = (tileW * tileH) / 144
  const tiles = tileSqFt > 0 ? Math.ceil(areaWithWaste / tileSqFt) : 0
  return { area, areaWithWaste, tiles, tilesPerSqFt: tileSqFt > 0 ? 1 / tileSqFt : 0 }
}

const fmt = (n: number, d = 0) => n.toLocaleString("en-PK", { maximumFractionDigits: d, minimumFractionDigits: 0 })

interface TileCalculatorProps {
  className?: string
  /** Compact card for the home band; full layout on /tile-calculator. */
  compact?: boolean
}

/** Area + 10% wastage and tile count. No prices: those are quoted directly. */
export function TileCalculator({ className, compact }: TileCalculatorProps) {
  const id = useId()
  const [length, setLength] = useState("12")
  const [width, setWidth] = useState("10")
  const [sizeIndex, setSizeIndex] = useState(0)
  const size = TILE_SIZES[sizeIndex]
  const result = estimateTiles(parseFloat(length) || 0, parseFloat(width) || 0, size.w, size.h)

  const inputClass =
    "h-11 w-full rounded-lg border border-input bg-muted px-3 text-sm text-ink outline-none focus:border-primary focus:ring-3 focus:ring-ring/20"

  return (
    <div className={cn("rounded-2xl bg-white p-6 text-ink shadow-xl", className)}>
      <p className={cn("font-bold", compact ? "text-lg" : "text-xl")}>Quick estimate</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs font-medium text-muted-foreground" htmlFor={`${id}-l`}>
          Length (ft)
          <input id={`${id}-l`} inputMode="decimal" type="number" min="0" step="0.5" value={length} onChange={(e) => setLength(e.target.value)} className={cn(inputClass, "mt-1.5")} />
        </label>
        <label className="text-xs font-medium text-muted-foreground" htmlFor={`${id}-w`}>
          Width (ft)
          <input id={`${id}-w`} inputMode="decimal" type="number" min="0" step="0.5" value={width} onChange={(e) => setWidth(e.target.value)} className={cn(inputClass, "mt-1.5")} />
        </label>
      </div>
      <label className="mt-3 block text-xs font-medium text-muted-foreground" htmlFor={`${id}-s`}>
        Tile size
        <select id={`${id}-s`} value={sizeIndex} onChange={(e) => setSizeIndex(Number(e.target.value))} className={cn(inputClass, "mt-1.5")}>
          {TILE_SIZES.map((s, i) => (
            <option key={s.label} value={i}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4 grid grid-cols-3 gap-2.5" aria-live="polite">
        <Stat label="Area" value={`${fmt(result.area, 1)} sq ft`} />
        <Stat label="+10% extra" value={`${fmt(result.areaWithWaste, 1)} sq ft`} />
        <Stat label="Tiles needed" value={fmt(result.tiles)} highlight />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        10% extra is added for cutting and breakage. {size.label} tiles ≈ {fmt(result.tilesPerSqFt, 2)} per sq ft. For a price, send this estimate to us on WhatsApp.
      </p>
    </div>
  )
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn("rounded-lg p-3", highlight ? "bg-primary text-white" : "bg-secondary")}>
      <p className={cn("text-[0.7rem]", highlight ? "text-white/80" : "text-muted-foreground")}>{label}</p>
      <p className="mt-1 text-sm font-bold sm:text-base">{value}</p>
    </div>
  )
}
