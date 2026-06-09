import { useEffect, useRef, useState, useCallback } from 'react'
import { Stage, Layer, Line, Text, Group, Circle } from 'react-konva'
import { useAppStore } from '../stores/useAppStore'
import {
  CANVAS_SIZE,
  MIN_ZOOM,
  MAX_ZOOM,
  TOOLS,
} from '../utils/constants'
import throttle from 'lodash.throttle'
import debounce from 'lodash.debounce'

function screenToCanvas(sx, sy, pos, scale) {
  return {
    x: (sx - pos.x) / scale,
    y: (sy - pos.y) / scale,
  }
}

export default function CanvasStage({
  strokes,
  texts,
  cursors,
  drawingStrokes,
  onAddStroke,
  onEraseAt,
  onAddText,
  onSetCursor,
  onSetDrawing,
  onClearDrawing,
}) {
  const {
    activeTool,
    brushSize,
    brushColor,
    eraserSize,
    stageScale,
    stagePosition,
    setStageScale,
    setStagePosition,
    isMobile,
  } = useAppStore()

  const stageRef = useRef(null)
  const containerRef = useRef(null)
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  const isPanning = useRef(false)
  const lastPos = useRef(null)
  const [localStroke, setLocalStroke] = useState(null)
  const isErasing = useRef(false)
  const spacePressed = useRef(false)
  const touchesRef = useRef([])
  const pinchStart = useRef(null)

  const [textInput, setTextInput] = useState(null)
  const textCommitRef = useRef(false)
  const layerRef = useRef(null)

  // Layer caching: clear on changes, re-cache after idle
  const scheduleCache = useRef(debounce(() => {
    if (layerRef.current) {
      layerRef.current.cache()
    }
  }, 1000))

  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.clearCache()
    }
    scheduleCache.current()
  }, [strokes, texts, drawingStrokes, localStroke])

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Space key tracking
  useEffect(() => {
    const down = (e) => {
      if (e.code === 'Space') spacePressed.current = true
    }
    const up = (e) => {
      if (e.code === 'Space') spacePressed.current = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  // Cursor broadcast throttled
  const throttledSetCursor = useRef(throttle((x, y) => {
    onSetCursor({ x, y })
  }, 33))

  const throttledSetDrawing = useRef(throttle((drawing) => {
    onSetDrawing(drawing)
  }, 33))

  // Center on first mount if position is default
  useEffect(() => {
    if (stagePosition.x === 0 && stagePosition.y === 0 && stageScale === 1) {
      const cx = size.width / 2 - (CANVAS_SIZE / 2)
      const cy = size.height / 2 - (CANVAS_SIZE / 2)
      setStagePosition({ x: cx, y: cy })
    }
  }, []) // eslint-disable-line

  const getPointerCanvasPos = useCallback((e) => {
    const stage = stageRef.current
    if (!stage) return null
    const pos = stage.getPointerPosition()
    if (!pos) return null
    return screenToCanvas(pos.x, pos.y, stagePosition, stageScale)
  }, [stagePosition, stageScale])

  // Wheel zoom
  const handleWheel = useCallback((e) => {
    e.evt.preventDefault()
    const stage = stageRef.current
    if (!stage) return

    const oldScale = stageScale
    const pointer = stage.getPointerPosition()
    const mousePointTo = {
      x: (pointer.x - stagePosition.x) / oldScale,
      y: (pointer.y - stagePosition.y) / oldScale,
    }

    const zoomFactor = 1.1
    let newScale = oldScale
    if (e.evt.deltaY < 0) {
      newScale = oldScale * zoomFactor
    } else {
      newScale = oldScale / zoomFactor
    }
    newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale))

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    }

    setStageScale(newScale)
    setStagePosition(newPos)
  }, [stageScale, stagePosition, setStageScale, setStagePosition])

  // Mouse down
  const handleMouseDown = useCallback((e) => {
    const stage = stageRef.current
    if (!stage) return
    const evt = e.evt

    const isMiddle = evt.button === 1
    const shouldPan = activeTool === TOOLS.PAN || isMiddle || (evt.button === 0 && spacePressed.current)

    if (shouldPan) {
      isPanning.current = true
      const pos = stage.getPointerPosition()
      lastPos.current = { x: pos.x, y: pos.y }
      return
    }

    if (activeTool === TOOLS.BRUSH && evt.button === 0) {
      const pos = getPointerCanvasPos()
      if (!pos) return
      const stroke = {
        id: crypto.randomUUID(),
        points: [pos.x, pos.y],
        color: brushColor,
        size: brushSize,
        tool: 'brush',
      }
      setLocalStroke(stroke)
      onSetDrawing({
        points: stroke.points,
        color: brushColor,
        size: brushSize,
      })
      return
    }

    if (activeTool === TOOLS.ERASER && evt.button === 0) {
      isErasing.current = true
      const pos = getPointerCanvasPos()
      if (pos) onEraseAt(pos.x, pos.y, eraserSize)
      return
    }

    if (activeTool === TOOLS.TEXT && evt.button === 0) {
      if (textCommitRef.current) return
      const pos = getPointerCanvasPos()
      if (!pos) return
      const screenPos = {
        x: pos.x * stageScale + stagePosition.x,
        y: pos.y * stageScale + stagePosition.y,
      }
      setTextInput({
        canvasX: pos.x,
        canvasY: pos.y,
        screenX: screenPos.x,
        screenY: screenPos.y,
        value: '',
      })
    }
  }, [activeTool, brushColor, brushSize, eraserSize, getPointerCanvasPos, onEraseAt, onSetDrawing, stageScale, stagePosition])

  // Mouse move
  const handleMouseMove = useCallback((e) => {
    const stage = stageRef.current
    if (!stage) return
    const pos = stage.getPointerPosition()
    if (!pos) return
    const canvasPos = screenToCanvas(pos.x, pos.y, stagePosition, stageScale)
    throttledSetCursor.current(canvasPos.x, canvasPos.y)

    if (isPanning.current && lastPos.current) {
      const dx = pos.x - lastPos.current.x
      const dy = pos.y - lastPos.current.y
      setStagePosition({ x: stagePosition.x + dx, y: stagePosition.y + dy })
      lastPos.current = { x: pos.x, y: pos.y }
      return
    }

    if (activeTool === TOOLS.BRUSH && localStroke) {
      const newPoints = [...localStroke.points, canvasPos.x, canvasPos.y]
      const updated = { ...localStroke, points: newPoints }
      setLocalStroke(updated)
      throttledSetDrawing.current({
        points: newPoints,
        color: brushColor,
        size: brushSize,
      })
      return
    }

    if (activeTool === TOOLS.ERASER && isErasing.current) {
      onEraseAt(canvasPos.x, canvasPos.y, eraserSize)
    }
  }, [activeTool, brushColor, brushSize, eraserSize, localStroke, onEraseAt, onSetDrawing, stagePosition, stageScale, setStagePosition])

  // Mouse up
  const handleMouseUp = useCallback(() => {
    if (isPanning.current) {
      isPanning.current = false
      lastPos.current = null
      return
    }

    if (activeTool === TOOLS.ERASER && isErasing.current) {
      isErasing.current = false
      return
    }

    if (activeTool === TOOLS.BRUSH && localStroke) {
      const stroke = {
        ...localStroke,
        timestamp: Date.now(),
      }
      onAddStroke(stroke)
      setLocalStroke(null)
      onClearDrawing()
      return
    }
  }, [activeTool, localStroke, onAddStroke, onClearDrawing])

  // Touch handling for two-finger pan/zoom
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onTouchStart = (e) => {
      touchesRef.current = Array.from(e.touches).map((t) => ({
        id: t.identifier,
        x: t.clientX,
        y: t.clientY,
      }))
      if (e.touches.length === 2) {
        const t1 = e.touches[0]
        const t2 = e.touches[1]
        pinchStart.current = {
          cx: (t1.clientX + t2.clientX) / 2,
          cy: (t1.clientY + t2.clientY) / 2,
          dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
          scale: stageScale,
          pos: { ...stagePosition },
        }
      }
    }

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchStart.current) {
        e.preventDefault()
        const t1 = e.touches[0]
        const t2 = e.touches[1]
        const cx = (t1.clientX + t2.clientX) / 2
        const cy = (t1.clientY + t2.clientY) / 2
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
        const start = pinchStart.current
        const scaleFactor = dist / start.dist
        let newScale = start.scale * scaleFactor
        newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale))

        const canvasPoint = {
          x: (start.cx - start.pos.x) / start.scale,
          y: (start.cy - start.pos.y) / start.scale,
        }
        const newPos = {
          x: cx - canvasPoint.x * newScale,
          y: cy - canvasPoint.y * newScale,
        }
        setStageScale(newScale)
        setStagePosition(newPos)
        return
      }
    }

    const onTouchEnd = () => {
      pinchStart.current = null
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [stageScale, stagePosition, setStageScale, setStagePosition])

  const commitText = () => {
    if (!textInput || !textInput.value.trim()) {
      setTextInput(null)
      return
    }
    onAddText({
      id: crypto.randomUUID(),
      x: textInput.canvasX,
      y: textInput.canvasY,
      text: textInput.value.trim(),
      color: brushColor,
      fontSize: 24,
      timestamp: Date.now(),
    })
    textCommitRef.current = true
    setTextInput(null)
    setTimeout(() => { textCommitRef.current = false }, 50)
  }

  const handleTextKeyDown = (e) => {
    if (e.key === 'Enter') commitText()
    if (e.key === 'Escape') setTextInput(null)
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {/* Dot grid background */}
      <div
        className="absolute left-0 top-0"
        style={{
          width: CANVAS_SIZE,
          height: CANVAS_SIZE,
          backgroundColor: '#ffffff',
          backgroundImage: 'radial-gradient(circle, #e5e5e5 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          transform: `translate(${stagePosition.x}px, ${stagePosition.y}px) scale(${stageScale})`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
      />

      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePosition.x}
        y={stagePosition.y}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{ background: 'transparent' }}
      >
        <Layer ref={layerRef}>
          {/* Strokes */}
          {strokes.map((stroke) => (
            <Line
              key={stroke.id}
              points={stroke.points}
              stroke={stroke.color}
              strokeWidth={stroke.size}
              lineCap="round"
              lineJoin="round"
              tension={0}
              perfectDrawEnabled={false}
              listening={false}
            />
          ))}

          {/* Texts */}
          {texts.map((t) => (
            <Text
              key={t.id}
              x={t.x}
              y={t.y}
              text={t.text}
              fontSize={t.fontSize || 24}
              fill={t.color || '#000'}
              fontFamily="sans-serif"
              listening={false}
            />
          ))}

          {/* Local current stroke preview */}
          {localStroke && (
            <Line
              points={localStroke.points}
              stroke={localStroke.color}
              strokeWidth={localStroke.size}
              lineCap="round"
              lineJoin="round"
              tension={0}
              listening={false}
            />
          )}

          {/* Other users' ephemeral drawing strokes */}
          {Object.entries(drawingStrokes).map(([id, ds]) => (
            ds && ds.points && ds.points.length >= 2 ? (
              <Line
                key={`draw-${id}`}
                points={ds.points}
                stroke={ds.color}
                strokeWidth={ds.size}
                lineCap="round"
                lineJoin="round"
                tension={0}
                listening={false}
              />
            ) : null
          ))}

          {/* Cursors */}
          {Object.entries(cursors).map(([id, c]) => (
            <Group key={`cursor-${id}`} x={c.x} y={c.y} listening={false}>
              <Circle radius={4} fill={c.color} />
              <Text
                text={c.name}
                x={8}
                y={-18}
                fontSize={12}
                fill={c.color}
                fontFamily="sans-serif"
                padding={2}
              />
            </Group>
          ))}
        </Layer>
      </Stage>

      {/* Text input overlay */}
      {textInput && (
        <input
          autoFocus
          type="text"
          value={textInput.value}
          onChange={(e) => setTextInput({ ...textInput, value: e.target.value })}
          onKeyDown={handleTextKeyDown}
          onBlur={commitText}
          className="absolute z-20 rounded border border-accent bg-page px-2 py-1 text-sm text-white outline-none"
          style={{
            left: textInput.screenX,
            top: textInput.screenY,
            minWidth: 120,
            transform: 'translate(-2px, -2px)',
          }}
          placeholder="Type..."
        />
      )}
    </div>
  )
}
