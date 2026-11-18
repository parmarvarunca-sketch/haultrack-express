ALTER TABLE public.load_requests ADD COLUMN amount numeric, ADD COLUMN invoiced_at timestamptz;

CREATE TABLE public.trucks (
  name text PRIMARY KEY,
  plate text,
  saaq_expiry date,
  last_maintenance date,
  notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.trucks TO authenticated;
GRANT ALL ON public.trucks TO service_role;
ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read trucks" ON public.trucks FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'dispatcher') OR public.has_role(auth.uid(),'driver'));
CREATE POLICY "dispatcher insert trucks" ON public.trucks FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'dispatcher'));
CREATE POLICY "dispatcher update trucks" ON public.trucks FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'dispatcher'));
INSERT INTO public.trucks (name) VALUES ('Truck 1'),('Truck 2');

CREATE OR REPLACE FUNCTION public.list_drivers()
RETURNS TABLE (id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.user_id, COALESCE(NULLIF(p.contact_name,''), u.email::text)
  FROM public.user_roles r
  JOIN auth.users u ON u.id = r.user_id
  LEFT JOIN public.profiles p ON p.id = r.user_id
  WHERE r.role = 'driver' AND public.has_role(auth.uid(),'dispatcher')
$$;
REVOKE EXECUTE ON FUNCTION public.list_drivers() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.list_drivers() TO authenticated;