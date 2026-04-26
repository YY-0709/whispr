'use client'

import { useState, useTransition, useRef, useEffect } from 'react'
import { createPost } from '@/app/actions'
import { useAuth } from './AuthProvider'

type Props = {
  onClose: () => void
}

const MAX = 280

export default function PostForm({ onClose }: Props) {
  const { user, loading } = useAuth()
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // 背景クリックで閉じる
  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleSubmit = () => {
    if (!content.trim() || !user || isPending) return
    setError(null)
    startTransition(async () => {
      try {
        await createPost(content.trim())
        onClose()
      } catch (e) {
        setError(e instanceof Error ? e.message : '投稿に失敗しました')
      }
    })
  }

  const remaining = MAX - content.length
  const isOverLimit = remaining < 0

  return (
    <div
      onClick={handleBackdrop}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-lg rounded-t-2xl border border-white/10 bg-zinc-900 p-5 shadow-2xl sm:rounded-2xl">
        {/* ヘッダー */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-950/60 text-xl ring-1 ring-purple-500/30">
            {user?.avatar_emoji ?? '👤'}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-200">
              {loading ? '読み込み中...' : (user?.nickname ?? '匿名')}
            </p>
            <p className="text-xs text-zinc-500">匿名投稿</p>
          </div>
          <button
            onClick={onClose}
            className="ml-auto rounded-full p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          >
            ✕
          </button>
        </div>

        {/* テキストエリア */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="今、なにを感じてる？"
          rows={5}
          className="w-full resize-none rounded-xl bg-zinc-800/60 p-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-500 outline-none focus:ring-1 focus:ring-purple-500/50"
        />

        {/* エラー */}
        {error && (
          <p className="mt-2 text-xs text-red-400">{error}</p>
        )}

        {/* フッター */}
        <div className="mt-3 flex items-center justify-between">
          {/* 文字数 */}
          <div className="relative flex h-7 w-7 items-center justify-center">
            <svg viewBox="0 0 28 28" className="h-7 w-7 -rotate-90">
              <circle cx="14" cy="14" r="11" fill="none" stroke="#3f3f46" strokeWidth="2.5" />
              <circle
                cx="14" cy="14" r="11"
                fill="none"
                stroke={isOverLimit ? '#f87171' : remaining < 20 ? '#fb923c' : '#a855f7'}
                strokeWidth="2.5"
                strokeDasharray={`${2 * Math.PI * 11}`}
                strokeDashoffset={`${2 * Math.PI * 11 * (1 - Math.min(content.length / MAX, 1))}`}
                strokeLinecap="round"
              />
            </svg>
            {remaining <= 20 && (
              <span className={`absolute text-[10px] font-medium ${isOverLimit ? 'text-red-400' : 'text-zinc-400'}`}>
                {remaining}
              </span>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!content.trim() || isOverLimit || isPending || loading}
            className="rounded-full bg-purple-600 px-6 py-2 text-sm font-semibold text-white transition-all hover:bg-purple-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isPending ? '投稿中…' : 'つぶやく'}
          </button>
        </div>
      </div>
    </div>
  )
}
