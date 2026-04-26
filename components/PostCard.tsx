'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Post } from '@/types'

type Props = {
  post: Post
  currentUserId?: string
  initialReacted?: boolean
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'たった今'
  if (mins < 60) return `${mins}分前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}時間前`
  return `${Math.floor(hours / 24)}日前`
}

export default function PostCard({ post, currentUserId, initialReacted = false }: Props) {
  const [wakaruCount, setWakaruCount] = useState(post.wakaru_count)
  const [reacted, setReacted] = useState(initialReacted)
  const [pending, setPending] = useState(false)

  const isExpired = post.expires_at ? new Date(post.expires_at) < new Date() : false

  const handleWakaru = async () => {
    if (reacted || !currentUserId || pending || isExpired) return

    // 楽観的更新
    setWakaruCount((c) => c + 1)
    setReacted(true)
    setPending(true)

    const supabase = createClient()
    const { error } = await supabase.rpc('increment_wakaru', {
      p_post_id: post.id,
      p_user_id: currentUserId,
    })

    setPending(false)

    if (error) {
      // ロールバック
      setWakaruCount((c) => c - 1)
      setReacted(false)
    }
  }

  return (
    <article className="group relative rounded-2xl border border-white/5 bg-zinc-900/60 p-5 backdrop-blur transition-colors hover:border-purple-500/20 hover:bg-zinc-900/80">
      {isExpired && (
        <span className="absolute right-4 top-4 rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
          期限切れ
        </span>
      )}

      {/* ユーザー情報 */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-950/60 text-xl ring-1 ring-purple-500/30">
          {post.users?.avatar_emoji ?? '👤'}
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-100">
            {post.users?.nickname ?? '匿名'}
          </p>
          <p className="text-xs text-zinc-500">{timeAgo(post.created_at)}</p>
        </div>
      </div>

      {/* 本文 */}
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200">
        {post.content}
      </p>

      {/* フッター */}
      <div className="mt-4 flex items-center gap-4">
        <button
          onClick={handleWakaru}
          disabled={reacted || isExpired || !currentUserId}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all
            ${reacted
              ? 'bg-purple-500/20 text-purple-300'
              : 'text-zinc-500 hover:bg-purple-500/10 hover:text-purple-400 active:scale-95'
            } disabled:cursor-not-allowed`}
        >
          <span className={`text-base transition-transform ${pending ? 'animate-bounce' : ''}`}>💜</span>
          <span>わかる</span>
          {wakaruCount > 0 && (
            <span className={reacted ? 'text-purple-400' : 'text-zinc-600'}>{wakaruCount}</span>
          )}
        </button>

        {post.expires_at && !isExpired && (
          <span className="ml-auto text-xs text-zinc-600">
            {new Date(post.expires_at).toLocaleDateString('ja-JP')} まで
          </span>
        )}
      </div>
    </article>
  )
}
