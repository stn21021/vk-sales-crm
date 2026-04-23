-- VK Sales CRM: Initial schema

-- ===== MANAGERS =====

CREATE TABLE IF NOT EXISTS managers (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'manager'
    CONSTRAINT managers_role_check CHECK (role IN ('manager', 'rop')),
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE managers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all managers"
  ON managers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own manager profile"
  ON managers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own manager profile"
  ON managers FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- ===== LEADS =====

CREATE TABLE IF NOT EXISTS leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  vk_peer_id bigint UNIQUE NOT NULL,
  vk_name text NOT NULL,
  vk_link text NOT NULL,
  first_seen_at timestamptz DEFAULT now() NOT NULL,
  last_message_at timestamptz,
  manager_id uuid REFERENCES managers(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'new'
    CONSTRAINT leads_status_check CHECK (status IN ('new','in_work','ignore','later','bought')),
  product text,
  source text CONSTRAINT leads_source_check
    CHECK (source IN ('ad','post','referral','other') OR source IS NULL),
  rejection_reason text,
  last_contact_at timestamptz,
  next_contact_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leads_vk_peer_id ON leads(vk_peer_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_manager_id ON leads(manager_id);
CREATE INDEX IF NOT EXISTS idx_leads_first_seen_at ON leads(first_seen_at DESC);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all leads"
  ON leads FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update leads"
  ON leads FOR UPDATE
  TO authenticated
  USING (true);

-- Service role bypass (for VK sync) works via SUPABASE_SERVICE_ROLE_KEY automatically

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  CREATE TRIGGER set_leads_updated_at
    BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ===== WEEKLY_REPORTS =====

CREATE TABLE IF NOT EXISTS weekly_reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  week_start date NOT NULL,
  week_end date NOT NULL,
  total_new_leads int NOT NULL DEFAULT 0,
  conversion_pct numeric(5,2) NOT NULL DEFAULT 0,
  status_breakdown jsonb NOT NULL DEFAULT '{}',
  manager_breakdown jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT weekly_reports_week_start_unique UNIQUE (week_start)
);

ALTER TABLE weekly_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view reports"
  ON weekly_reports FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert reports"
  ON weekly_reports FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update reports"
  ON weekly_reports FOR UPDATE
  TO authenticated
  USING (true);
