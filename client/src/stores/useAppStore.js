import { create } from 'zustand'
import { TOOLS } from '../utils/constants'

export const useAppStore = create((set, get) => ({
  // User identity
  userName: localStorage.getItem('wc-name') || '',
  userColor: localStorage.getItem('wc-color') || '',
  setUserName: (name) => {
    localStorage.setItem('wc-name', name)
    set({ userName: name })
  },
  setUserColor: (color) => {
    localStorage.setItem('wc-color', color)
    set({ userColor: color })
  },

  // Tools
  activeTool: TOOLS.BRUSH,
  setActiveTool: (tool) => set({ activeTool: tool }),

  // Brush options
  brushSize: 4,
  setBrushSize: (size) => set({ brushSize: size }),
  brushColor: '#000000',
  setBrushColor: (color) => set({ brushColor: color }),

  // Eraser size (shared with brush size ui)
  eraserSize: 20,
  setEraserSize: (size) => set({ eraserSize: size }),

  // Chat
  chatOpen: false,
  setChatOpen: (open) => set({ chatOpen: open }),
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),

  // UI
  showEntryModal: !localStorage.getItem('wc-name'),
  setShowEntryModal: (show) => set({ showEntryModal: show }),
  canvasFull: false,
  setCanvasFull: (full) => set({ canvasFull: full }),

  // Viewport
  stageScale: 1,
  stagePosition: { x: 0, y: 0 },
  setStageScale: (scale) => set({ stageScale: scale }),
  setStagePosition: (pos) => set({ stagePosition: pos }),

  // Mobile
  isMobile: window.innerWidth < 768,
  setIsMobile: (m) => set({ isMobile: m }),
}))

// Sync isMobile on resize
window.addEventListener('resize', () => {
  useAppStore.getState().setIsMobile(window.innerWidth < 768)
})
