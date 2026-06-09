import { useState } from 'react'
import { useAppStore } from '../stores/useAppStore'
import { generateFunName, getRandomColor } from '../utils/constants'

export default function EntryModal() {
  const { setUserName, setUserColor, setShowEntryModal } = useAppStore()
  const [name, setName] = useState(() => generateFunName())

  const handleConfirm = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    setUserName(trimmed)
    setUserColor(getRandomColor())
    setShowEntryModal(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-lg border border-border bg-panel p-6">
        <h2 className="mb-1 text-lg font-semibold text-white">Welcome to WorldCanva</h2>
        <p className="mb-4 text-sm text-gray-400">Enter a display name to join the canvas.</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
          className="mb-4 w-full rounded-md border border-border bg-page px-3 py-2 text-white outline-none focus:border-accent"
          autoFocus
        />
        <button
          onClick={handleConfirm}
          className="w-full rounded-md bg-accent py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Join Canvas
        </button>
      </div>
    </div>
  )
}
