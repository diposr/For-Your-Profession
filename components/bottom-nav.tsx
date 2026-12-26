"use client"

import { Flame, Bookmark, TrendingUp, User } from "lucide-react"
import type { Tab } from "@/lib/tabs"

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

const TAB_ITEMS: { id: Tab; label: string; icon: React.FC<any> }[] = [
  { id: "feed", label: "Untukmu", icon: Flame },
  { id: "saved", label: "Tersimpan", icon: Bookmark },
  { id: "progress", label: "Progres", icon: TrendingUp },
  { id: "profile", label: "Profil", icon: User },
]

/**
 * Slim tab bar with short labels, so the Feed keeps most of the screen while
 * the newer tabs (Tersimpan, Progres) stay discoverable.
 */
export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="flex-shrink-0"
      style={{
        background: "#0A0A0A",
        paddingBottom: "env(safe-area-inset-bottom)",
        borderTop: "0.5px solid #2A2A2A",
      }}
    >
      <div className="flex items-stretch" style={{ height: "56px" }}>
        {TAB_ITEMS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FFD60A]"
            >
              <Icon
                className="h-[22px] w-[22px] transition-colors"
                strokeWidth={isActive ? 2.25 : 1.75}
                color={isActive ? "#FF4D1C" : "#B3B3B3"}
                fill={isActive && tab.id !== "progress" ? "#FF4D1C" : "transparent"}
                aria-hidden
              />
              <span
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: "11px",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? "#FF4D1C" : "#B3B3B3",
                }}
              >
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
