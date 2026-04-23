-- Allow vk_peer_id to be NULL for Telegram leads
ALTER TABLE leads ALTER COLUMN vk_peer_id DROP NOT NULL;

-- Add Telegram fields
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'vk',
  ADD COLUMN IF NOT EXISTS tg_chat_id bigint,
  ADD COLUMN IF NOT EXISTS tg_username text;

-- Unique index for Telegram chat (when not null)
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_tg_chat_id
  ON leads(tg_chat_id) WHERE tg_chat_id IS NOT NULL;
