export const CANVAS_SIZE = 5000
export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 4
export const STROKE_LIMIT = 50000
export const MESSAGE_LIMIT = 200

export const CURSOR_COLORS = [
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#a855f7', // purple
  '#14b8a6', // teal
  '#6366f1', // indigo
  '#d946ef', // fuchsia
  '#0ea5e9', // sky
  '#f43f5e', // rose
]

export const BRUSH_SIZES = [4, 10, 20, 36]

export const COLOR_PALETTE = [
  '#000000',
  '#ffffff',
  '#9ca3af',
  '#6b7280',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#fca5a5',
  '#fdba74',
  '#93c5fd',
  '#c4b5fd',
]

export const TOOLS = {
  BRUSH: 'brush',
  ERASER: 'eraser',
  TEXT: 'text',
  PAN: 'pan',
}

const ADJECTIVES = [
  'Happy', 'Silly', 'Brave', 'Clever', 'Swift', 'Bright', 'Calm', 'Witty',
  'Bold', 'Fancy', 'Jolly', 'Lucky', 'Noble', 'Quirky', 'Sly', 'Zesty',
  'Blue', 'Red', 'Green', 'Golden', 'Silver', 'Purple', 'Orange', 'Crimson',
]

const NOUNS = [
  'Fox', 'Bear', 'Wolf', 'Hawk', 'Owl', 'Lynx', 'Moose', 'Otter',
  'Seal', 'Deer', 'Eagle', 'Raven', 'Duck', 'Frog', 'Toad', 'Newt',
  'Panda', 'Koala', 'Llama', 'Zebra', 'Tiger', 'Puma', 'Bison', 'Elk',
]

export function generateFunName() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)]
  const num = Math.floor(Math.random() * 99) + 1
  return `${adj}${noun}${num}`
}

export function getRandomColor() {
  return CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]
}

export function getInitials(name) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function formatTime(ts) {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
