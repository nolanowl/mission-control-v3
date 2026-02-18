'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: '🎯' },
  { name: 'Tasks', href: '/tasks', icon: '📋' },
  { name: 'Content', href: '/content', icon: '📝' },
  { name: 'Calendar', href: '/calendar', icon: '📅' },
  { name: 'Memory', href: '/memory', icon: '🧠' },
  { name: 'Team', href: '/team', icon: '👥' },
]

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static z-40 h-full w-64 bg-secondary border-r border-border flex flex-col transition-transform lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Header */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-xl">
              🦉
            </div>
            <div>
              <div className="font-semibold text-white text-sm">Nolan 🦉</div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                Online
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                pathname === item.href
                  ? "bg-amber-500/10 text-amber-400"
                  : "text-gray-400 hover:bg-primary hover:text-gray-200"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border text-xs text-gray-500">
          Mission Control v3.0
        </div>
      </aside>
    </>
  )
}