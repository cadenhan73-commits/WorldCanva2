import { MessageCircle } from 'lucide-react'
import { useAppStore } from '../stores/useAppStore'
import { getInitials } from '../utils/constants'

export default function TopBar({ users, unreadCount, onToggleChat }) {
  const { chatOpen, isMobile, userName, userColor } = useAppStore()

  return (
    <div className="fixed left-0 right-0 top-0 z-40 flex h-11 items-center justify-between border-b border-border bg-chrome px-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-white">WorldCanva</span>
      </div>

      <div className="flex items-center gap-3">
        {/* Presence */}
        {isMobile ? (
          <span className="text-xs text-gray-400">{users.length + 1} online</span>
        ) : (
          <div className="flex items-center gap-1">
            {/* Self + others capped at 5 total */}
            {[{ id: 'self', name: `${userName} (You)`, color: userColor }, ...users]
              .slice(0, 5)
              .map((u) => (
                <div
                  key={u.id}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: u.color }}
                  title={u.name}
                >
                  {getInitials(u.name)}
                </div>
              ))}
            {users.length + 1 > 5 && (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-border text-[10px] font-bold text-gray-300">
                +{users.length + 1 - 5}
              </div>
            )}
          </div>
        )}

        {/* Chat toggle */}
        <button
          onClick={() => onToggleChat()}
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-border hover:text-white"
        >
          <MessageCircle size={18} />
          {unreadCount > 0 && !chatOpen && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
