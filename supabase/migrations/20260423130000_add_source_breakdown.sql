ALTER TABLE weekly_reports
  ADD COLUMN IF NOT EXISTS source_breakdown jsonb DEFAULT '{}';
