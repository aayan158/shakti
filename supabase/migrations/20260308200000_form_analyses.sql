-- Form analysis results from MoveNet video processing
CREATE TABLE public.form_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  exercise TEXT NOT NULL,
  weight TEXT,
  equipment TEXT,
  notes TEXT,
  video_path TEXT,
  rep_count INT,
  form_score INT,
  range_of_motion_rating TEXT,
  stability_score INT,
  symmetry_score INT,
  safety_warnings TEXT[],
  correction_tips TEXT[],
  metrics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.form_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own analyses" ON public.form_analyses
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Coaches can view trainee analyses" ON public.form_analyses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.coach_trainees
      WHERE coach_id = auth.uid() AND trainee_id = form_analyses.user_id
    )
  );
