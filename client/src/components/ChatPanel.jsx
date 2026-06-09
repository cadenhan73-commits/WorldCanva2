import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { useAppStore } from '../stores/useAppStore'
import { formatTime } from '../utils/constants'

export default function ChatPanel({ messages, onSend }) {
  const { chatOpen, setChatOpen, userName, isMobile } = useAppStore()
  const [text, setText] = useState('')
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend({
      id: crypto.randomUUID(),
      userId: crypto.randomUUID(),
      name: userName,
      text: trimmed,
      timestamp: Date.now(),
    })
    setText('')
  }

  return (
    <>
      {/* Backdrop on mobile */}
      {isMobile && chatOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setChatOpen(false)}
        />
      )}

      <div
        className={
          'fixed right-0 top-11 z-50 flex h-[calc(100%-44px)] flex-col border-l border-border bg-panel transition-transform duration-150 ease-in-out ' +
          (isMobile ? 'w-full' : 'w-[260px]') +
          ' ' +
          (chatOpen ? 'translate-x-0' : 'translate-x-full')
        }
      >
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-sm font-medium text-white">Chat</span>
          <button
            onClick={() => setChatOpen(false)}
            className="text-sm text-gray-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <div ref={scrollRef} className="custom-scrollbar flex-1 overflow-y-auto px-3 py-2">
          {messages.length === 0 && (
            <p className="mt-4 text-center text-xs text-gray-500">No messages yet.</p>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className="mb-3">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-accent">{msg.name}</span>
                <span className="text-[10px] text-gray-500">{formatTime(msg.timestamp)}</span>
              </div>
              <p className="mt-0.5 text-sm text-gray-200">{msg.text}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-border px-3 py-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 rounded-md border border-border bg-page px-2 py-1.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-accent"
          />
          <button
            onClick={handleSend}
            className="flex h-8 w-8 items-center justify-center rounded-md text-accent hover:bg-accent/10"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
