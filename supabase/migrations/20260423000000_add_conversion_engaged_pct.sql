ALTER TABLE weekly_reports
  ADD COLUMN IF NOT EXISTS conversion_engaged_pct numeric DEFAULT 0;
