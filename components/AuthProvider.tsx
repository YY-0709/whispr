'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@/types'

const EMOJIS = ['🌙', '🦊', '🌊', '🍃', '⭐', '🎭', '🔮', '🦋', '🐢', '🌅', '🗺️', '📺']
const ADJECTIVES = ['静かな', '深夜の', '霧の中の', '名無しの', 'ひっそりした', '迷子の', '夜型の', '遠くの']
const NOUNS = ['旅人', '観察者', '詩人', '声', '影', '夢想家', '通り過ぎる人', '傍観者']

function randomNickname() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)]
  return adj + noun
}

function randomEmoji() {
  return EMOJIS[Math.floor(Math.random() * EMOJIS.length)]
}

type AuthContextType = {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function init() {
      // 既存セッションを確認
      let { data: { session } } = await supabase.auth.getSession()

      // なければ匿名サインイン
      if (!session) {
        const { data } = await supabase.auth.signInAnonymously()
        session = data.session
      }

      if (!session?.user) {
        setLoading(false)
        return
      }

      const uid = session.user.id

      // usersテーブルにレコードがあるか確認
      const { data: existing } = await supabase
        .from('users')
        .select('*')
        .eq('id', uid)
        .maybeSingle()

      if (existing) {
        setUser(existing as User)
      } else {
        const { data: created } = await supabase
          .from('users')
          .insert({ id: uid, nickname: randomNickname(), avatar_emoji: randomEmoji() })
          .select()
          .single()
        if (created) setUser(created as User)
      }

      setLoading(false)
    }

    init()
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}
