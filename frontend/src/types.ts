export interface Application {
  id: string;
  user_id: string;
  company: string;
  position: string;
  status: string;
  application_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
