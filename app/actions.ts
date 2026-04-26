'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPost(content: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('認証されていません')

  const { error } = await supabase
    .from('posts')
    .insert({ user_id: user.id, content })

  if (error) throw new Error(error.message)

  revalidatePath('/')
}
