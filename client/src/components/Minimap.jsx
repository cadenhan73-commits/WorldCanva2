import { useEffect, useRef } from 'react'
import { CANVAS_SIZE } from '../utils/constants'

export default function Minimap({ strokes, texts, stageScale, stagePosition, onJump }) {
  const canvasRef = useRef(null)

  const isMobile = window.innerWidth < 768
  const width = isMobile ? 120 : 160
  const height = isMobile ? 90 : 120
  const scale = width / CANVAS_SIZE

  useEffect(() => {
    const timer = setTimeout(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, width, height)

      // Background
      ctx.fillStyle = '#1a1a1a'
      ctx.fillRect(0, 0, width, height)

      // Draw strokes
      for (const stroke of strokes) {
        if (!stroke.points || stroke.points.length < 2) continue
        ctx.beginPath()
        ctx.strokeStyle = stroke.color || '#fff'
        ctx.lineWidth = Math.max(0.5, (stroke.size || 1) * scale)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        const pts = stroke.points
        ctx.moveTo(pts[0] * scale, pts[1] * scale)
        for (let i = 2; i < pts.length; i += 2) {
          ctx.lineTo(pts[i] * scale, pts[i + 1] * scale)
        }
        ctx.stroke()
      }

      // Draw texts (as small dots)
      ctx.fillStyle = '#888'
      for (const t of texts) {
        ctx.beginPath()
        ctx.arc(t.x * scale, t.y * scale, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // Viewport rect
      const viewW = (window.innerWidth / stageScale) * scale
      const viewH = (window.innerHeight / stageScale) * scale
      const viewX = (-stagePosition.x / stageScale) * scale
      const viewY = (-stagePosition.y / stageScale) * scale

      ctx.strokeStyle = '#7C6AF7'
      ctx.lineWidth = 1
      ctx.strokeRect(viewX, viewY, viewW, viewH)
    }, 200)

    return () => clearTimeout(timer)
  }, [strokes, texts, stageScale, stagePosition, width, height, scale])

  const handleClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const canvasX = x / scale
    const canvasY = y / scale
    onJump(canvasX, canvasY)
  }

  return (
    <div
      className="fixed bottom-3 right-3 z-30 overflow-hidden rounded border border-border bg-chrome"
      style={{ width, height }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onClick={handleClick}
        className="cursor-pointer"
      />
    </div>
  )
}
