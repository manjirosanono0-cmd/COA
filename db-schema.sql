-- ─────────────────────────────────────────────
-- TTRPG – Supabase SQL Schema
-- Führe dies im Supabase SQL Editor aus (einmalig)
-- ─────────────────────────────────────────────

-- Users (wird von Supabase Auth verwaltet, wir speichern nur Zusatzinfos)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM now()) * 1000)
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own data" ON users FOR SELECT USING (id = current_setting('app.user_id', true)::text);

-- Rooms
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  gm_id TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM now()) * 1000)
);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active rooms" ON rooms FOR SELECT USING (is_active = true);

-- Room Players (viele-zu-viele)
CREATE TABLE IF NOT EXISTS room_players (
  room_id TEXT REFERENCES rooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('gm', 'player')),
  PRIMARY KEY (room_id, user_id)
);

ALTER TABLE room_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read room players" ON room_players FOR SELECT USING (true);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  room_id TEXT REFERENCES rooms(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'chat' CHECK (type IN ('chat', 'dice', 'system')),
  user_id TEXT,
  username TEXT NOT NULL,
  text TEXT NOT NULL,
  formula TEXT,
  result JSONB,
  total INTEGER,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read messages" ON messages FOR SELECT USING (true);

-- Characters
CREATE TABLE IF NOT EXISTS characters (
  user_id TEXT NOT NULL,
  room_id TEXT REFERENCES rooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  attributes JSONB NOT NULL DEFAULT '{}',
  PRIMARY KEY (user_id, room_id)
);

ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read characters" ON characters FOR SELECT USING (true);

-- Indices
CREATE INDEX IF NOT EXISTS idx_rooms_code ON rooms(code);
CREATE INDEX IF NOT EXISTS idx_rooms_active ON rooms(is_active);
CREATE INDEX IF NOT EXISTS idx_messages_room ON messages(room_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_room_players_room ON room_players(room_id);
