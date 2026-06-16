-- Interview Tracker MVP - Supabase Schema + RLS

CREATE TABLE applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  company text NOT NULL,
  position text NOT NULL,
  status text NOT NULL CHECK (status IN ('Applied', 'Interviewing', 'Offer', 'Rejected')),
  application_date date,
  notes text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX idx_applications_user_id ON applications (user_id);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select own apps"
ON applications FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "insert own apps"
ON applications FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "update own apps"
ON applications FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "delete own apps"
ON applications FOR DELETE
USING (user_id = auth.uid());
