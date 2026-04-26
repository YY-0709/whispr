import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import TimelineFeed from '@/components/TimelineFeed'
import type { Post } from '@/types'

export const dynamic = 'force-dynamic'

export default async function TimelinePage() {
  const supabase = await createClient()

  const now = new Date().toISOString()
  const { data: posts, error } = await supabase
    .from('posts')
    .select('*, users(*)')
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('posts fetch error:', error.message)
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <TimelineFeed initialPosts={(posts ?? []) as Post[]} />
    </div>
  )
}
