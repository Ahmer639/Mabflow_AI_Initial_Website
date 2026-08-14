/*
# Create MabFlow lead capture table

1. New Tables
- `mabflow_leads` stores demo requests and revenue recovery plan inquiries.
- `id` uniquely identifies each inquiry.
- `name`, `medspa_name`, `email`, and `phone` identify the prospect.
- `monthly_inquiries`, `primary_bottleneck`, and `source` capture qualification details.
- `created_at` records when the inquiry was submitted.
2. Security
- Row-level security is enabled.
- The public landing page may create and manage its own shared lead records through the anon key.
- Separate CRUD policies are provided for anon and authenticated visitors.
3. Notes
- This is a single-tenant marketing site and does not require accounts.
- No existing tables or user data are modified.
*/

CREATE TABLE IF NOT EXISTS public.mabflow_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  medspa_name text NOT NULL,
  email text NOT NULL,
  phone text,
  monthly_inquiries integer,
  primary_bottleneck text,
  source text NOT NULL DEFAULT 'landing_page',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.mabflow_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read mabflow leads" ON public.mabflow_leads;
CREATE POLICY "Public can read mabflow leads" ON public.mabflow_leads FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can create mabflow leads" ON public.mabflow_leads;
CREATE POLICY "Public can create mabflow leads" ON public.mabflow_leads FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update mabflow leads" ON public.mabflow_leads;
CREATE POLICY "Public can update mabflow leads" ON public.mabflow_leads FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete mabflow leads" ON public.mabflow_leads;
CREATE POLICY "Public can delete mabflow leads" ON public.mabflow_leads FOR DELETE TO anon, authenticated USING (true);