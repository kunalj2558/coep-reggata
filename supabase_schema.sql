-- 99th COEP Regatta Database Schema for Supabase

-- 1. Events Table
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  full_desc TEXT,
  timing TEXT NOT NULL,
  period TEXT NOT NULL,
  venue TEXT NOT NULL,
  image TEXT,
  specs JSONB,
  rules TEXT[],
  history_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Spectator Passes Table
CREATE TABLE IF NOT EXISTS public.passes (
  pass_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  category TEXT NOT NULL,
  enclosure TEXT NOT NULL,
  status TEXT DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
  qr_data TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Corporate & Sponsorship Inquiries Table
CREATE TABLE IF NOT EXISTS public.inquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  tier TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Project Jaldoot Volunteers Table
CREATE TABLE IF NOT EXISTS public.volunteers (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college TEXT,
  role TEXT DEFAULT 'General Volunteer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Global Festival Settings Table
CREATE TABLE IF NOT EXISTS public.settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with open public access policies
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Allow public read & write (can be restricted to authenticated admins later)
CREATE POLICY "Public Read Events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public Write Events" ON public.events FOR ALL USING (true);

CREATE POLICY "Public Read Passes" ON public.passes FOR SELECT USING (true);
CREATE POLICY "Public Write Passes" ON public.passes FOR ALL USING (true);

CREATE POLICY "Public Read Inquiries" ON public.inquiries FOR SELECT USING (true);
CREATE POLICY "Public Write Inquiries" ON public.inquiries FOR ALL USING (true);

CREATE POLICY "Public Read Volunteers" ON public.volunteers FOR SELECT USING (true);
CREATE POLICY "Public Write Volunteers" ON public.volunteers FOR ALL USING (true);

CREATE POLICY "Public Read Settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Public Write Settings" ON public.settings FOR ALL USING (true);

-- Insert Default Events
INSERT INTO public.events (id, title, category, short_desc, full_desc, timing, period, venue, image)
VALUES 
  ('mashaal-dance', 'Mashaal Dance', 'Signature Climax', 'A luminous spectacle where flaming torches glide across the pitch-black water in sacred synchronization.', 'The iconic soul of the COEP Regatta since the mid-20th century.', '20:15 - 21:00', 'Night', 'Central River Arena (Mula Basin)', '/gallery/1.jpg'),
  ('kayak-ballet', 'Kayak Ballet', 'Artistry', 'Graceful synchronized kayaking performances showcasing balance, symmetry, and illuminated paddle choreography.', 'A seamless blend of aquatic athleticism and theatrical rhythm.', '19:15 - 20:00', 'Night', 'Mula River Main Course', '/gallery/2.jpg'),
  ('shell-games', 'Shell Games', 'Olympic Racing', 'Precision, power, and aerodynamic dominance in the fastest rowing shells on the Mula River.', 'The high-speed competitive heart of Regatta.', '10:00 - 15:30', 'Day', '500m Regatta Sprint Course', '/gallery/3.jpg'),
  ('punt-formation', 'Punt Formation', 'Tradition', 'Creative architectural formations showcasing incredible balance, discipline, and boat mastery on traditional punts.', 'Traditional flat-bottomed wooden punts steered using bamboo poles.', '17:30 - 18:30', 'Day', 'Upstream Basin & Sangam Junction', '/gallery/4.jpg'),
  ('telematches', 'Telematches', 'Competitive', 'Exciting water sports obstacle challenges testing speed, balance, boat tilting, and agility in a crowd-favourite spectacle.', 'A thrilling series of aquatic team games and obstacle courses.', '15:30 - 17:00', 'Day', 'Spectator Basin Frontage', '/gallery/6.jpg'),
  ('arrow-formation', 'Arrow Formation', 'Display', 'Sleek canoes and sculls cutting through the twilight waters in an aerodynamic flying arrow formation.', 'As dusk settles over the Mula River, a disciplined fleet forms a razor-sharp V-formation.', '18:45 - 19:15', 'Night', 'Full River Course (500m to Finish)', '/gallery/5.jpg')
ON CONFLICT (id) DO NOTHING;
