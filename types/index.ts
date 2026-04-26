export type User = {
  id: string
  nickname: string
  avatar_emoji: string
  created_at: string
}

export type Post = {
  id: string
  user_id: string
  content: string
  wakaru_count: number
  expires_at: string | null
  created_at: string
  users?: User
}

export type Wakaru = {
  id: string
  user_id: string
  post_id: string
  created_at: string
}
