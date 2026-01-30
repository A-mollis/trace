-- Create table for tap records
CREATE TABLE public.taps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  button_id TEXT NOT NULL,
  tapped_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  hour INTEGER NOT NULL DEFAULT EXTRACT(HOUR FROM now())
);

-- Enable RLS
ALTER TABLE public.taps ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (no login required per spec)
CREATE POLICY "Anyone can insert taps"
ON public.taps
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow anonymous selects for admin view (will add proper admin auth later)
CREATE POLICY "Anyone can read taps"
ON public.taps
FOR SELECT
TO anon, authenticated
USING (true);

-- Create indexes for efficient queries
CREATE INDEX idx_taps_date ON public.taps(date);
CREATE INDEX idx_taps_button_id ON public.taps(button_id);
CREATE INDEX idx_taps_user_id ON public.taps(user_id);
CREATE INDEX idx_taps_hour ON public.taps(hour);