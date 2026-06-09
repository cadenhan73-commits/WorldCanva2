import { useEffect, useRef, useState, useCallback } from 'react'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { MESSAGE_LIMIT, STROKE_LIMIT } from '../utils/constants'
import { useAppStore } from '../stores/useAppStore'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:1234'
const ROOM = 'worldcanva-main'

export function useYjs() {
  const store = useAppStore()
  const [strokes, setStrokes] = useState([])
  const [texts, setTexts] = useState([])
  const [messages, setMessages] = useState([])
  const [users, setUsers] = useState([])
  const [cursors, setCursors] = useState({})
  const [drawingStrokes, setDrawingStrokes] = useState({})

  const refs = useRef({
    ydoc: null,
    provider: null,
    awareness: null,
    strokesY: null,
    textsY: null,
    messagesY: null,
    strokeObserver: null,
    textObserver: null,
    messageObserver: null,
    awarenessHandler: null,
  })

  useEffect(() => {
    const ydoc = new Y.Doc()
    const provider = new WebsocketProvider(WS_URL, ROOM, ydoc)
    const awareness = provider.awareness

    const strokesY = ydoc.getArray('strokes')
    const textsY = ydoc.getArray('texts')
    const messagesY = ydoc.getArray('messages')

    refs.current = { ydoc, provider, awareness, strokesY, textsY, messagesY }

    const updateStrokes = () => setStrokes(strokesY.toArray().slice())
    const updateTexts = () => setTexts(textsY.toArray().slice())
    const updateMessages = () => {
      const arr = messagesY.toArray()
      setMessages(arr.slice())
      // enforce limit
      if (arr.length > MESSAGE_LIMIT) {
        messagesY.delete(0, arr.length - MESSAGE_LIMIT)
      }
    }

    strokesY.observe(updateStrokes)
    textsY.observe(updateTexts)
    messagesY.observe(updateMessages)

    updateStrokes()
    updateTexts()
    updateMessages()

    const updateAwareness = () => {
      const states = awareness.getStates()
      const clientId = awareness.clientID
      const userMap = []
      const cursorMap = {}
      const drawingMap = {}

      states.forEach((state, id) => {
        if (id === clientId) return
        if (state.user) {
          userMap.push({
            id,
            name: state.user.name,
            color: state.user.color,
            initials: state.user.name?.slice(0, 2).toUpperCase() || '?',
          })
        }
        if (state.cursor) {
          cursorMap[id] = {
            x: state.cursor.x,
            y: state.cursor.y,
            name: state.user?.name || 'Unknown',
            color: state.user?.color || '#888',
          }
        }
        if (state.drawing) {
          drawingMap[id] = state.drawing
        }
      })

      setUsers(userMap)
      setCursors(cursorMap)
      setDrawingStrokes(drawingMap)
    }

    awareness.on('change', updateAwareness)
    updateAwareness()

    return () => {
      strokesY.unobserve(updateStrokes)
      textsY.unobserve(updateTexts)
      messagesY.unobserve(updateMessages)
      awareness.off('change', updateAwareness)
      provider.destroy()
      ydoc.destroy()
    }
  }, [])

  const addStroke = useCallback((stroke) => {
    const { strokesY } = refs.current
    if (!strokesY) return
    if (strokesY.length >= STROKE_LIMIT) {
      useAppStore.getState().setCanvasFull(true)
      return
    }
    useAppStore.getState().setCanvasFull(false)
    strokesY.push([stroke])
  }, [])

  const eraseAt = useCallback((x, y, radius) => {
    const { strokesY } = refs.current
    if (!strokesY) return
    const r2 = radius * radius
    const arr = strokesY.toArray()
    const toDelete = []
    const toInsert = []

    for (let i = arr.length - 1; i >= 0; i--) {
      const stroke = arr[i]
      if (!stroke.points || stroke.points.length < 2) {
        toDelete.push(i)
        continue
      }
      const newPoints = []
      const pts = stroke.points
      for (let j = 0; j < pts.length; j += 2) {
        const px = pts[j]
        const py = pts[j + 1]
        const dx = px - x
        const dy = py - y
        if (dx * dx + dy * dy > r2) {
          newPoints.push(px, py)
        }
      }
      if (newPoints.length === 0) {
        toDelete.push(i)
      } else if (newPoints.length < pts.length) {
        toDelete.push(i)
        toInsert.push({ index: i, stroke: { ...stroke, points: newPoints } })
      }
    }

    if (toDelete.length === 0) return

    // Sort delete indices descending and batch
    toDelete.sort((a, b) => b - a)
    strokesY.doc.transact(() => {
      let offset = 0
      for (let i = 0; i < toDelete.length; i++) {
        const idx = toDelete[i]
        strokesY.delete(idx, 1)
        const ins = toInsert.find((t) => t.index === idx)
        if (ins) {
          strokesY.insert(idx, [ins.stroke])
        }
      }
    })
  }, [])

  const addText = useCallback((textObj) => {
    const { textsY } = refs.current
    if (!textsY) return
    textsY.push([textObj])
  }, [])

  const deleteText = useCallback((id) => {
    const { textsY } = refs.current
    if (!textsY) return
    const arr = textsY.toArray()
    const idx = arr.findIndex((t) => t.id === id)
    if (idx >= 0) textsY.delete(idx, 1)
  }, [])

  const addMessage = useCallback((msg) => {
    const { messagesY } = refs.current
    if (!messagesY) return
    messagesY.push([msg])
  }, [])

  const setLocalCursor = useCallback((cursor) => {
    const { awareness } = refs.current
    if (!awareness) return
    awareness.setLocalStateField('cursor', cursor)
  }, [])

  const setLocalDrawingStroke = useCallback((drawing) => {
    const { awareness } = refs.current
    if (!awareness) return
    awareness.setLocalStateField('drawing', drawing)
  }, [])

  const clearLocalDrawingStroke = useCallback(() => {
    const { awareness } = refs.current
    if (!awareness) return
    awareness.setLocalStateField('drawing', null)
  }, [])

  const setUserInfo = useCallback((name, color) => {
    const { awareness } = refs.current
    if (!awareness) return
    awareness.setLocalStateField('user', { name, color })
  }, [])

  return {
    strokes,
    texts,
    messages,
    users,
    cursors,
    drawingStrokes,
    addStroke,
    eraseAt,
    addText,
    deleteText,
    addMessage,
    setLocalCursor,
    setLocalDrawingStroke,
    clearLocalDrawingStroke,
    setUserInfo,
  }
}
