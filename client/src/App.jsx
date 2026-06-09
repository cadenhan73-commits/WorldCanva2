import { useEffect, useCallback, useRef } from 'react'
import { useAppStore } from './stores/useAppStore'
import { useYjs } from './hooks/useYjs'
import EntryModal from './components/EntryModal'
import Toolbar from './components/Toolbar'
import TopBar from './components/TopBar'
import ChatPanel from './components/ChatPanel'
import Minimap from './components/Minimap'
import CanvasStage from './components/CanvasStage'

export default function App() {
  const {
    showEntryModal,
    userName,
    userColor,
    chatOpen,
    setChatOpen,
    unreadCount,
    setUnreadCount,
    incrementUnread,
    stageScale,
    stagePosition,
    setStagePosition,
    canvasFull,
  } = useAppStore()

  const {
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
  } = useYjs()

  // Set user info in awareness once we have it
  useEffect(() => {
    if (userName && userColor) {
      setUserInfo(userName, userColor)
    }
  }, [userName, userColor, setUserInfo])

  // Chat unread
  const lastMessageCount = useRef(0)
  useEffect(() => {
    if (chatOpen) {
      setUnreadCount(0)
      lastMessageCount.current = messages.length
    } else {
      if (messages.length > lastMessageCount.current) {
        setUnreadCount(messages.length - lastMessageCount.current)
      }
      lastMessageCount.current = messages.length
    }
  }, [chatOpen, messages.length, setUnreadCount])

  const handleToggleChat = useCallback(() => {
    setChatOpen(!chatOpen)
  }, [chatOpen, setChatOpen])

  const handleJump = useCallback((cx, cy) => {
    const newPos = {
      x: window.innerWidth / 2 - cx * stageScale,
      y: window.innerHeight / 2 - cy * stageScale,
    }
    setStagePosition(newPos)
  }, [stageScale, setStagePosition])

  return (
    <div className="relative h-full w-full bg-page">
      {showEntryModal && <EntryModal />}

      <TopBar
        users={users}
        unreadCount={unreadCount}
        onToggleChat={handleToggleChat}
      />

      <Toolbar />

      <div className="h-full w-full pt-11">
        <CanvasStage
          strokes={strokes}
          texts={texts}
          cursors={cursors}
          drawingStrokes={drawingStrokes}
          onAddStroke={addStroke}
          onEraseAt={eraseAt}
          onAddText={addText}
          onSetCursor={setLocalCursor}
          onSetDrawing={setLocalDrawingStroke}
          onClearDrawing={clearLocalDrawingStroke}
        />
      </div>

      <Minimap
        strokes={strokes}
        texts={texts}
        stageScale={stageScale}
        stagePosition={stagePosition}
        onJump={handleJump}
      />

      <ChatPanel messages={messages} onSend={addMessage} />

      {canvasFull && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-md border border-border bg-chrome px-3 py-1.5 text-xs text-gray-400">
          Canvas is full
        </div>
      )}
    </div>
  )
}
