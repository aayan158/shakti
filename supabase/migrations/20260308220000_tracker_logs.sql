-- Tracker logs table for weight and PR tracking
CREATE TABLE IF NOT EXISTS public.tracker_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  type text NOT NULL CHECK (type IN ('weight', 'pr')),
  exercise text,               -- null for weight entries
  value numeric NOT NULL,      -- weight in lbs, or PR weight
  unit text NOT NULL DEFAULT 'lbs',
  reps integer,                -- for PR entries
  notes text,
  logged_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.tracker_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own tracker logs"
  ON public.tracker_logs FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Coaches can view their athletes tracker logs"
  ON public.tracker_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.coach_trainees
      WHERE coach_id = auth.uid() AND trainee_id = tracker_logs.user_id
    )
  );
