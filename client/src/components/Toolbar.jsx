import { Pencil, Eraser, Type, Hand } from 'lucide-react'
import { useAppStore } from '../stores/useAppStore'
import { TOOLS } from '../utils/constants'
import BrushPanel from './BrushPanel'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const TOOL_CONFIG = [
  { id: TOOLS.BRUSH, icon: Pencil, label: 'Brush' },
  { id: TOOLS.ERASER, icon: Eraser, label: 'Eraser' },
  { id: TOOLS.TEXT, icon: Type, label: 'Text' },
  { id: TOOLS.PAN, icon: Hand, label: 'Pan' },
]

export default function Toolbar() {
  const { activeTool, setActiveTool, isMobile, canvasFull } = useAppStore()

  if (isMobile) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-center gap-1 border-t border-border bg-chrome px-2 py-1">
        {TOOL_CONFIG.map((tool) => {
          const disabled = canvasFull && (tool.id === TOOLS.BRUSH || tool.id === TOOLS.TEXT)
          return (
            <div key={tool.id} className="relative">
              <button
                onClick={() => !disabled && setActiveTool(tool.id)}
                disabled={disabled}
                className={cn(
                  'flex h-11 min-w-[44px] items-center justify-center rounded-md transition-colors',
                  activeTool === tool.id ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-white',
                  disabled && 'opacity-30'
                )}
                title={tool.label}
              >
                <tool.icon size={20} />
              </button>
              {(tool.id === TOOLS.BRUSH || tool.id === TOOLS.ERASER) && activeTool === tool.id && (
                <BrushPanel isMobile />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="fixed left-3 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-1 rounded-lg border border-border bg-chrome p-1">
      {TOOL_CONFIG.map((tool) => {
        const disabled = canvasFull && (tool.id === TOOLS.BRUSH || tool.id === TOOLS.TEXT)
        return (
          <div key={tool.id} className="relative">
            <button
              onClick={() => !disabled && setActiveTool(tool.id)}
              disabled={disabled}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                activeTool === tool.id ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-white',
                disabled && 'opacity-30'
              )}
              title={tool.label}
            >
              <tool.icon size={20} />
            </button>
            {(tool.id === TOOLS.BRUSH || tool.id === TOOLS.ERASER) && activeTool === tool.id && (
              <BrushPanel isMobile={false} />
            )}
          </div>
        )
      })}
    </div>
  )
}
