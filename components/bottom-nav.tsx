"use client"

import { Flame, Zap, User } from "lucide-react"

type Tab = "feed" | "quest" | "profile"

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

/**
 * Slim, icon-only tab bar (like Instagram/TikTok) so the Feed gets as much of
 * the screen as possible. Labels stay available to screen readers.
 */
export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs: { id: Tab; label: string; icon: React.FC<any> }[] = [
    { id: "feed", label: "Feed", icon: Flame },
    { id: "quest", label: "Quest", icon: Zap },
    { id: "profile", label: "Profile", icon: User },
  ]

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex-shrink-0"
      style={{
        background: '#0A0A0A',
        paddingBottom: 'env(safe-area-inset-bottom)',
        borderTop: '0.5px solid #2A2A2A'
      }}
    >
      <div className="flex items-stretch" style={{ height: '48px' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
              title={tab.label}
              className="flex-1 flex items-center justify-center transition-colors"
            >
              <Icon
                className="h-6 w-6 transition-colors"
                strokeWidth={isActive ? 2.25 : 1.75}
                color={isActive ? '#FF4D1C' : '#B3B3B3'}
                fill={isActive ? '#FF4D1C' : 'transparent'}
              />
            </button>
          )
        })}
      </div>
    </nav>
  )
}
