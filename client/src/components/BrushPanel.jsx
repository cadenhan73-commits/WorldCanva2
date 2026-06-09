import { useAppStore } from '../stores/useAppStore'
import { BRUSH_SIZES, COLOR_PALETTE, TOOLS } from '../utils/constants'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export default function BrushPanel({ isMobile }) {
  const { activeTool, brushSize, setBrushSize, brushColor, setBrushColor, eraserSize, setEraserSize } = useAppStore()

  const isEraser = activeTool === TOOLS.ERASER
  const size = isEraser ? eraserSize : brushSize
  const setSize = isEraser ? setEraserSize : setBrushSize

  if (activeTool !== TOOLS.BRUSH && activeTool !== TOOLS.ERASER) return null

  const panelClass = isMobile
    ? 'fixed left-0 right-0 bottom-14 z-50 rounded-t-xl border border-border bg-panel p-3'
    : 'absolute left-full top-0 ml-2 w-48 rounded-lg border border-border bg-panel p-3'

  return (
    <div className={panelClass}>
      <div className="mb-3">
        <div className="mb-1 text-xs font-medium text-gray-400">Size</div>
        <div className="flex items-center gap-3">
          {BRUSH_SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={cn(
                'flex items-center justify-center rounded-full border-2',
                size === s ? 'border-accent' : 'border-transparent'
              )}
              style={{ width: Math.max(s + 8, 24), height: Math.max(s + 8, 24) }}
            >
              <div
                className="rounded-full bg-white"
                style={{ width: s, height: s }}
              />
            </button>
          ))}
        </div>
      </div>

      {!isEraser && (
        <div>
          <div className="mb-1 text-xs font-medium text-gray-400">Color</div>
          <div className="grid grid-cols-8 gap-2">
            {COLOR_PALETTE.map((c) => (
              <button
                key={c}
                onClick={() => setBrushColor(c)}
                className={cn(
                  'h-6 w-6 rounded-full border-2',
                  brushColor === c ? 'border-accent' : 'border-transparent'
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
