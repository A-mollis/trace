-- Add CHECK constraint for valid button_id values
ALTER TABLE public.taps 
ADD CONSTRAINT valid_button_id 
CHECK (button_id IN ('relieved', 'confused', 'understand', 'cleared', 'here'));