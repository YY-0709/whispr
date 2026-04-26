'use client'

import { useAuth } from './AuthProvider'

type Props = {
  onPostClick: () => void
}

export default function Header({ onPostClick }: Props) {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <h1 className="bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-xl font-bold tracking-tight text-transparent">
          Whispr
        </h1>
        <div className="flex items-center gap-3">
          {user && (
            <span className="text-lg" title={user.nickname}>
              {user.avatar_emoji}
            </span>
          )}
          <button
            onClick={onPostClick}
            className="rounded-full bg-purple-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-purple-500 active:scale-95"
          >
            つぶやく
          </button>
        </div>
      </div>
    </header>
  )
}
