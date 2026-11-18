ALTER TABLE public.load_requests
  ADD COLUMN driver_id uuid,
  ADD COLUMN truck text,
  ADD COLUMN job_status text NOT NULL DEFAULT 'assigned',
  ADD COLUMN bol_path text,
  ADD COLUMN signature_path text,
  ADD COLUMN delivered_at timestamptz;

CREATE POLICY "driver select assigned" ON public.load_requests FOR SELECT TO authenticated USING (driver_id = auth.uid());
CREATE POLICY "driver update assigned" ON public.load_requests FOR UPDATE TO authenticated USING (driver_id = auth.uid()) WITH CHECK (driver_id = auth.uid());

CREATE TABLE public.circle_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL,
  truck text NOT NULL,
  passed boolean NOT NULL,
  defect_level text,
  notes text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.circle_checks TO authenticated;
GRANT ALL ON public.circle_checks TO service_role;
ALTER TABLE public.circle_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own checks insert" ON public.circle_checks FOR INSERT TO authenticated WITH CHECK (driver_id = auth.uid());
CREATE POLICY "own or dispatcher checks select" ON public.circle_checks FOR SELECT TO authenticated USING (driver_id = auth.uid() OR public.has_role(auth.uid(), 'dispatcher'));

CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL,
  truck text NOT NULL,
  kind text NOT NULL DEFAULT 'fuel',
  photo_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.expenses TO authenticated;
GRANT ALL ON public.expenses TO service_role;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own expenses insert" ON public.expenses FOR INSERT TO authenticated WITH CHECK (driver_id = auth.uid());
CREATE POLICY "own or dispatcher expenses select" ON public.expenses FOR SELECT TO authenticated USING (driver_id = auth.uid() OR public.has_role(auth.uid(), 'dispatcher'));

CREATE POLICY "driver uploads insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'driver-uploads' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "driver uploads select" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'driver-uploads' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'dispatcher')));