-- Create role_requests table for parking owner and admin access requests
-- Run this in your Supabase SQL Editor

-- Create role_requests table
CREATE TABLE public.role_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  requested_role TEXT NOT NULL CHECK (requested_role IN ('parking_owner', 'admin')),
  company_name TEXT,
  parking_location TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  request_details JSONB,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.role_requests ENABLE ROW LEVEL SECURITY;

-- Policies for role_requests
CREATE POLICY "Users can view own requests" ON public.role_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all requests" ON public.role_requests FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);
CREATE POLICY "Users can insert own requests" ON public.role_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can update requests" ON public.role_requests FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Create parking_owner role enum
DO $$ 
BEGIN
    DROP TYPE IF EXISTS public.app_role CASCADE;
END $$;

CREATE TYPE public.app_role AS ENUM ('admin', 'user', 'parking_owner');

-- Add parking_owner role to existing enum if needed
-- Note: This will require updating existing data if app_role enum already exists

-- Create trigger for updated_at
CREATE TRIGGER update_role_requests_updated_at BEFORE UPDATE ON public.role_requests 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to approve role requests
CREATE OR REPLACE FUNCTION public.approve_role_request(
  request_id UUID,
  reviewer_id UUID,
  approved BOOLEAN DEFAULT true,
  rejection_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_record RECORD;
BEGIN
  -- Get the request
  SELECT * INTO request_record 
  FROM public.role_requests 
  WHERE id = request_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Role request not found';
  END IF;
  
  -- Update the request
  UPDATE public.role_requests 
  SET 
    status = CASE WHEN approved THEN 'approved' ELSE 'rejected' END,
    reviewed_by = reviewer_id,
    reviewed_at = now(),
    rejection_reason = rejection_reason
  WHERE id = request_id;
  
  -- If approved, add the role
  IF approved THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (request_record.user_id, request_record.requested_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN TRUE;
END;
$$;

-- Success message
SELECT 'Role requests table and functions created successfully!' as result;
