-- ============================================================
-- Whispr — Supabase Schema
-- ============================================================

-- users
CREATE TABLE users (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname     TEXT        NOT NULL,
  avatar_emoji TEXT        NOT NULL DEFAULT '👤',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- posts
CREATE TABLE posts (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content      TEXT        NOT NULL CHECK (char_length(content) <= 280),
  wakaru_count INTEGER     NOT NULL DEFAULT 0,
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- wakaru (リアクション)
CREATE TABLE wakaru (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id    UUID        NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, post_id)
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_posts_created_at  ON posts (created_at DESC);
CREATE INDEX idx_posts_expires_at  ON posts (expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_wakaru_post_id    ON wakaru (post_id);
CREATE INDEX idx_wakaru_user_id    ON wakaru (user_id);

-- ============================================================
-- Function: increment wakaru_count atomically
-- ============================================================
CREATE OR REPLACE FUNCTION increment_wakaru(p_post_id UUID, p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO wakaru (user_id, post_id) VALUES (p_user_id, p_post_id);
  UPDATE posts SET wakaru_count = wakaru_count + 1 WHERE id = p_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- RLS Policies (Row Level Security)
-- ============================================================
ALTER TABLE users   ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts   ENABLE ROW LEVEL SECURITY;
ALTER TABLE wakaru  ENABLE ROW LEVEL SECURITY;

-- users: 全員読み取り可、自分のレコードのみ更新可
CREATE POLICY "users_select_all"  ON users FOR SELECT USING (true);
CREATE POLICY "users_insert_own"  ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own"  ON users FOR UPDATE USING (auth.uid() = id);

-- posts: 全員読み取り可（期限切れ除外はクライアント側で）、自分の投稿のみ削除可
CREATE POLICY "posts_select_all"  ON posts FOR SELECT USING (true);
CREATE POLICY "posts_insert_own"  ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "posts_delete_own"  ON posts FOR DELETE USING (auth.uid() = user_id);

-- wakaru: 全員読み取り可、自分のレコードのみ作成・削除可
CREATE POLICY "wakaru_select_all" ON wakaru FOR SELECT USING (true);
CREATE POLICY "wakaru_insert_own" ON wakaru FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wakaru_delete_own" ON wakaru FOR DELETE USING (auth.uid() = user_id);
