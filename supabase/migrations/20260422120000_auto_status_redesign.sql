-- Auto-status redesign: remove manual fields, add message direction tracking

ALTER TABLE leads
  DROP COLUMN IF EXISTS manager_id,
  DROP COLUMN IF EXISTS status,
  DROP COLUMN IF EXISTS product,
  DROP COLUMN IF EXISTS source,
  DROP COLUMN IF EXISTS rejection_reason,
  DROP COLUMN IF EXISTS last_contact_at,
  DROP COLUMN IF EXISTS next_contact_at,
  DROP COLUMN IF EXISTS notes,
  DROP COLUMN IF EXISTS last_message_at;

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS last_client_msg_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_manager_msg_at timestamptz,
  ADD COLUMN IF NOT EXISTS is_bought boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS week_start date NOT NULL DEFAULT CURRENT_DATE;

CREATE INDEX IF NOT EXISTS idx_leads_week_start ON leads(week_start);
CREATE INDEX IF NOT EXISTS idx_leads_is_bought ON leads(is_bought);

-- Update weekly_reports status_breakdown to support new statuses (jsonb is flexible, no change needed)
-- Just ensure the table exists with correct shape
