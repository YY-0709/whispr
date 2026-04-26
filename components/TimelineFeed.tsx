'use client'

import { useState, useEffect } from 'react'
import PostCard from './PostCard'
import PostForm from './PostForm'
import Header from './Header'
import { useAuth } from './AuthProvider'
import { createClient } from '@/lib/supabase/client'
import type { Post } from '@/types'

type Props = {
  initialPosts: Post[]
}

export default function TimelineFeed({ initialPosts }: Props) {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [myWakaruIds, setMyWakaruIds] = useState<Set<string>>(new Set())

  // ユーザーが確定したら自分のwakaru済みpost一覧を取得
  useEffect(() => {
    if (!user) return
    const supabase = createClient()
    supabase
      .from('wakaru')
      .select('post_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setMyWakaruIds(new Set(data.map((w) => w.post_id)))
      })
  }, [user])

  return (
    <>
    <Header onPostClick={() => setShowForm(true)} />
    <main className="mx-auto max-w-xl px-4 pb-24 pt-4">
      {/* 投稿フォームトリガー */}
      <div className="mb-6 rounded-2xl border border-white/5 bg-zinc-900/60 p-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-950/60 text-xl ring-1 ring-purple-500/30">
            {user?.avatar_emoji ?? '👤'}
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex-1 rounded-xl bg-zinc-800/60 px-4 py-2.5 text-left text-sm text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-400"
          >
            今、なにを感じてる？
          </button>
        </div>
      </div>

      {/* タブ（表示のみ・将来実装） */}
      <div className="mb-4 flex gap-1 rounded-xl bg-zinc-900/60 p-1">
        {['最新', 'わかる順', '期限あり'].map((tab, i) => (
          <button
            key={tab}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors
              ${i === 0 ? 'bg-purple-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* フィード */}
      <div className="flex flex-col gap-3">
        {initialPosts.length === 0 ? (
          <div className="py-20 text-center text-sm text-zinc-600">
            <p className="mb-2 text-3xl">🌙</p>
            まだ投稿がありません。<br />最初につぶやいてみましょう。
          </div>
        ) : (
          initialPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={user?.id}
              initialReacted={myWakaruIds.has(post.id)}
            />
          ))
        )}
      </div>

      {/* 投稿モーダル */}
      {showForm && <PostForm onClose={() => setShowForm(false)} />}

      {/* FAB */}
      <div className="fixed bottom-6 right-6">
        <button
          onClick={() => setShowForm(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-600 text-2xl shadow-lg shadow-purple-900/40 transition-all hover:bg-purple-500 hover:shadow-purple-700/50 active:scale-95"
        >
          ✏️
        </button>
      </div>
    </main>
    </>
  )
}
