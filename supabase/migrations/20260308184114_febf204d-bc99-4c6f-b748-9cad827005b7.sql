
-- Fix 1: Always assign 'trainee' role on signup, ignore user-provided metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  
  -- Always assign trainee role; coach promotion must be done by an admin
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'trainee');
  
  RETURN NEW;
END;
$$;

-- Fix 2: Drop the overly permissive ALL policy and replace with scoped policies that check coach role
DROP POLICY "Coaches can manage their trainees" ON public.coach_trainees;

CREATE POLICY "Coaches can insert trainees" ON public.coach_trainees
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = coach_id
    AND public.has_role(auth.uid(), 'coach')
  );

CREATE POLICY "Coaches can select their trainees" ON public.coach_trainees
  FOR SELECT TO authenticated
  USING (
    auth.uid() = coach_id
    AND public.has_role(auth.uid(), 'coach')
  );

CREATE POLICY "Coaches can update their trainees" ON public.coach_trainees
  FOR UPDATE TO authenticated
  USING (
    auth.uid() = coach_id
    AND public.has_role(auth.uid(), 'coach')
  )
  WITH CHECK (
    auth.uid() = coach_id
    AND public.has_role(auth.uid(), 'coach')
  );

CREATE POLICY "Coaches can delete their trainees" ON public.coach_trainees
  FOR DELETE TO authenticated
  USING (
    auth.uid() = coach_id
    AND public.has_role(auth.uid(), 'coach')
  );
