-- ====================================================================
-- 99TH COEP BOAT CLUB REGATTA — COMPLETE CMS DATABASE MIGRATION
-- Theme: "Forged in Glory — A Legacy Beyond Time"
-- ====================================================================

-- 1. EXPAND & UPDATE EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  full_desc TEXT,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  event_date TEXT,
  start_time TEXT,
  end_time TEXT,
  timing TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('Day', 'Night')),
  venue TEXT NOT NULL,
  address TEXT,
  map_link TEXT,
  image TEXT,
  thumbnail TEXT,
  banner TEXT,
  additional_images TEXT[],
  video_url TEXT,
  rules TEXT[],
  eligibility TEXT,
  registration_link TEXT,
  contact_info TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  specs JSONB,
  history_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. SCHEDULE TABLE
CREATE TABLE IF NOT EXISTS public.schedule (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  time TEXT NOT NULL,
  venue TEXT NOT NULL,
  location_details TEXT,
  category TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('Day', 'Night')),
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'completed')),
  publication_status TEXT DEFAULT 'published' CHECK (publication_status IN ('published', 'draft')),
  event_id TEXT,
  image TEXT,
  incharge TEXT,
  notes TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. GALLERY TABLE
CREATE TABLE IF NOT EXISTS public.gallery (
  id BIGSERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT NOT NULL,
  caption TEXT,
  description TEXT,
  photographer TEXT DEFAULT 'COEP Boat Club Media Team',
  category TEXT NOT NULL,
  album TEXT DEFAULT '99th Regatta',
  edition TEXT DEFAULT '99th Regatta',
  date TEXT,
  alt_text TEXT,
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. DEPARTMENTS TABLE (Supports dynamic ordering: e.g. placing Web & Tech after Secretary!)
CREATE TABLE IF NOT EXISTS public.departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TEAM MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department_id TEXT REFERENCES public.departments(id) ON DELETE SET NULL,
  department_name TEXT NOT NULL,
  image TEXT,
  bio TEXT,
  email TEXT,
  phone TEXT,
  instagram TEXT,
  linkedin TEXT,
  other_url TEXT,
  display_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. PARTNERS & SPONSORS TABLE
CREATE TABLE IF NOT EXISTS public.partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo TEXT,
  logo_text TEXT,
  description TEXT,
  website TEXT,
  instagram TEXT,
  linkedin TEXT,
  tier TEXT NOT NULL,
  year TEXT DEFAULT '2027',
  contact TEXT,
  display_order INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. MEDIA ASSETS TABLE
CREATE TABLE IF NOT EXISTS public.media_assets (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  alt_text TEXT,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) & PUBLIC ACCESS POLICIES
-- ====================================================================
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Clean drop existing policies to avoid conflicts
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Public Read Events" ON public.events;
  DROP POLICY IF EXISTS "Public Write Events" ON public.events;
  DROP POLICY IF EXISTS "Public Read Schedule" ON public.schedule;
  DROP POLICY IF EXISTS "Public Write Schedule" ON public.schedule;
  DROP POLICY IF EXISTS "Public Read Gallery" ON public.gallery;
  DROP POLICY IF EXISTS "Public Write Gallery" ON public.gallery;
  DROP POLICY IF EXISTS "Public Read Departments" ON public.departments;
  DROP POLICY IF EXISTS "Public Write Departments" ON public.departments;
  DROP POLICY IF EXISTS "Public Read TeamMembers" ON public.team_members;
  DROP POLICY IF EXISTS "Public Write TeamMembers" ON public.team_members;
  DROP POLICY IF EXISTS "Public Read Partners" ON public.partners;
  DROP POLICY IF EXISTS "Public Write Partners" ON public.partners;
  DROP POLICY IF EXISTS "Public Read Media" ON public.media_assets;
  DROP POLICY IF EXISTS "Public Write Media" ON public.media_assets;
  DROP POLICY IF EXISTS "Public Read Audit" ON public.audit_logs;
  DROP POLICY IF EXISTS "Public Write Audit" ON public.audit_logs;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

CREATE POLICY "Public Read Events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public Write Events" ON public.events FOR ALL USING (true);

CREATE POLICY "Public Read Schedule" ON public.schedule FOR SELECT USING (true);
CREATE POLICY "Public Write Schedule" ON public.schedule FOR ALL USING (true);

CREATE POLICY "Public Read Gallery" ON public.gallery FOR SELECT USING (true);
CREATE POLICY "Public Write Gallery" ON public.gallery FOR ALL USING (true);

CREATE POLICY "Public Read Departments" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Public Write Departments" ON public.departments FOR ALL USING (true);

CREATE POLICY "Public Read TeamMembers" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Public Write TeamMembers" ON public.team_members FOR ALL USING (true);

CREATE POLICY "Public Read Partners" ON public.partners FOR SELECT USING (true);
CREATE POLICY "Public Write Partners" ON public.partners FOR ALL USING (true);

CREATE POLICY "Public Read Media" ON public.media_assets FOR SELECT USING (true);
CREATE POLICY "Public Write Media" ON public.media_assets FOR ALL USING (true);

CREATE POLICY "Public Read Audit" ON public.audit_logs FOR SELECT USING (true);
CREATE POLICY "Public Write Audit" ON public.audit_logs FOR ALL USING (true);

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ====================================================================
-- SEED DATA: DEPARTMENTS (Flexible ordering with Web & Tech after Secretary)
-- ====================================================================
INSERT INTO public.departments (id, name, description, display_order)
VALUES 
  ('leadership', 'Secretariat & Executive Leadership', 'Core administration and overall festival direction', 1),
  ('web-tech', 'Web & Technology Operations', 'Digital systems, live streaming, pass generation and web platforms', 2),
  ('accounts', 'Finance & Documentation', 'Budgeting, vendor auditing, and archival administration', 3),
  ('design', 'Creative & Visual Design', 'Branding, stage design, festival emblems, and aesthetic direction', 4),
  ('esm', 'Equipment & Fleet Safety (ESM)', 'Maintenance and safety protocols for 80+ historic boats and racing shells', 5),
  ('infra', 'Infrastructure & River Staging', 'Pontoons, floating bridges, sound stages, and spectator enclosures', 6),
  ('vfx', 'VFX & Media Arts', 'Synchronized river lighting, laser projection, and drone cinematography', 7),
  ('media', 'Media & Public Relations', 'Press broadcasting, television coverage, and digital social media', 8),
  ('sponsorship', 'Sponsorship & Partnerships', 'Corporate relationships, industrial partners, and hospitality', 9),
  ('safety', 'Safety & Emergency Rescue', 'Certified naval rescue divers and 24/7 medical patrol squads', 10)
ON CONFLICT (id) DO UPDATE SET 
  name = EXCLUDED.name, 
  display_order = EXCLUDED.display_order;

-- ====================================================================
-- SEED DATA: SCHEDULE ENTRIES
-- ====================================================================
INSERT INTO public.schedule (id, title, description, date, time, venue, category, period, status, publication_status, display_order)
VALUES
  ('sch-1', 'Grand Inauguration & Traditional Puja', 'Opening blessings on the Mula waters with hoisting of the 99th Regatta Flag.', '2027-02-15', '09:00 AM', 'Boat Club Pontoons', 'Ceremony', 'Day', 'completed', 'published', 1),
  ('sch-2', 'Single Scull Preliminary Heats', 'Individual scullers battle for spots in the afternoon championship finals.', '2027-02-15', '10:00 AM', '500m Course', 'Olympic Racing', 'Day', 'completed', 'published', 2),
  ('sch-3', 'Double Sculls & Coxed Fours Sprint', 'High-speed team rowing sprint trials with coxswain tactical commands.', '2027-02-15', '11:30 AM', '500m Course', 'Olympic Racing', 'Day', 'completed', 'published', 3),
  ('sch-4', 'Inter-Collegiate Invitational Regatta', 'Invited university teams compete against COEP rowers in 500m head-to-head dashes.', '2027-02-15', '01:30 PM', 'Sprint Track', 'Racing', 'Day', 'upcoming', 'published', 4),
  ('sch-5', 'Telematches & Water Obstacle Derbies', 'Exciting obstacle courses, kayak tilts, and aquatic agility trials.', '2027-02-15', '03:30 PM', 'Spectator Basin', 'Competitive', 'Day', 'upcoming', 'published', 5),
  ('sch-6', 'Punt Formations & Human Pyramids', 'Traditional wooden punts interlock into breathtaking multi-tiered pyramids.', '2027-02-15', '05:00 PM', 'Central River', 'Tradition', 'Day', 'upcoming', 'published', 6),
  ('sch-7', 'Sunset River Salutation & Dignitary Welcome', 'Arrival of esteemed alumni, national water sports dignitaries, and festival address.', '2027-02-15', '06:30 PM', 'VIP Enclosure', 'Ceremony', 'Night', 'upcoming', 'published', 7),
  ('sch-8', 'The Arrow Formation Display', 'Sleek racing craft cut through twilight in unified aerodynamic chevron formations.', '2027-02-15', '07:00 PM', 'River Basin', 'Display', 'Night', 'upcoming', 'published', 8),
  ('sch-9', 'Kayak Ballet with Illuminated Oars', 'Synchronized symphony of illuminated paddles dancing in darkness.', '2027-02-15', '07:45 PM', 'River Main Stage', 'Artistry', 'Night', 'upcoming', 'published', 9),
  ('sch-10', 'THE MASHAAL DANCE (The Soul of Regatta)', 'Pitch darkness gives way to the sacred flame torches gliding upon the water.', '2027-02-15', '08:30 PM', 'Central Waters', 'Signature Climax', 'Night', 'upcoming', 'published', 10),
  ('sch-11', 'Grand Centenary Fireworks & Prize Distribution', 'Presentation of historic trophies and road-to-100 centenary countdown salute.', '2027-02-15', '09:30 PM', 'Riverbank Promenade', 'Celebration', 'Night', 'upcoming', 'published', 11)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, time = EXCLUDED.time;

-- ====================================================================
-- SEED DATA: PARTNERS & SPONSORS
-- ====================================================================
INSERT INTO public.partners (id, name, tier, logo_text, description, display_order, status, is_featured)
VALUES
  ('sp-1', 'Maharashtra Maritime Development Board', 'Title Partner', 'MMDB', 'Promoting aquatic sports and maritime heritage across Maharashtra.', 1, 'published', true),
  ('sp-2', 'Tata Motors', 'Chief Partner', 'TATA MOTORS', 'Engineering innovation driving student athletic excellence since 1965.', 2, 'published', true),
  ('sp-3', 'Bharat Forge', 'Associate Partner', 'BHARAT FORGE', 'Forging strength and indigenous engineering precision.', 3, 'published', true),
  ('sp-4', 'Persistent Systems', 'Excellence Partner', 'PERSISTENT', 'Empowering digital innovation and student-led global projects.', 4, 'published', true),
  ('sp-5', 'Bank of Maharashtra', 'Stability Partner', 'BANK OF MAHARASHTRA', 'Official banking partner of COEP Technological University.', 5, 'published', false),
  ('sp-6', 'Praj Industries', 'Sustainability Partner', 'PRAJ', 'Championing sustainable river ecosystems and clean water initiatives.', 6, 'published', false),
  ('sp-7', 'Sakal Media Group', 'Media Partner', 'SAKAL', 'Exclusive regional press and print media broadcast partner.', 7, 'published', false),
  ('sp-8', 'Radio City 91.1 FM', 'Media Partner', 'RADIO CITY', 'Official on-air radio broadcast partner for the 99th Regatta.', 8, 'published', false)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, tier = EXCLUDED.tier;

-- ====================================================================
-- SEED DATA: INITIAL GALLERY IMAGES (35 Downloaded Official Photos)
-- ====================================================================
INSERT INTO public.gallery (image_url, title, category, album, caption, display_order, status, is_featured)
VALUES
  ('/gallery/1.jpg', 'The Sacred Mashaal Flame', 'Mashaal Dance', 'Night Shows', 'Synchronized fire torches carried by rowers standing on punts in pitch-black river silence.', 1, 'published', true),
  ('/gallery/2.jpg', 'Kayak Ballet Luminescence', 'Kayak Ballet', 'Night Shows', 'Neon illuminated kayaks weaving interlocking spiral choreographies across Mula waters.', 2, 'published', true),
  ('/gallery/3.jpg', 'Racing Sculls at Dawn Mist', 'Shell Races', 'Racing', 'Singles and doubles shells cutting cleanly through early morning calm on the 500m straight track.', 3, 'published', true),
  ('/gallery/4.jpg', 'Traditional Punt Formations', 'Punt Formations', 'Tradition', 'Three-tiered acrobatic human pyramid balanced on wooden river punts locked gunwale-to-gunwale.', 4, 'published', true),
  ('/gallery/5.jpg', 'Arrow Formation Spectacle', 'Arrow Formation', 'Display', 'Sleek rowing craft forming the iconic illuminated arrowhead piercing through the dusk river.', 5, 'published', true),
  ('/gallery/6.jpg', 'Mula Riverbank Spectators', 'Atmosphere & Heritage', 'Heritage', 'Over 12,000 spectators and alumni packing the riverbanks and Sangam Bridge under festive illumination.', 6, 'published', true),
  ('/gallery/7.jpg', 'Mashaal Geometry in the Dark', 'Mashaal Dance', 'Night Shows', 'Blazing circular fire patterns spun in absolute rhythm by disciplined stroke rowers.', 7, 'published', false),
  ('/gallery/8.jpg', 'Precision Blade Feathering', 'Shell Races', 'Racing', 'Coxed Four oars slicing through the water with millisecond stroke synchronicity.', 8, 'published', false),
  ('/gallery/9.jpg', 'Kayak Slalom Pyrotechnics', 'Kayak Ballet', 'Night Shows', 'Colorful LED-rigged kayaks carving sharp reverse turns against rising water sprays.', 9, 'published', false),
  ('/gallery/10.jpg', 'Tower of Courage Punt Stunt', 'Punt Formations', 'Tradition', 'High-risk standing formations executed atop moving wooden punts propelled by bamboo poles.', 10, 'published', false)
ON CONFLICT DO NOTHING;

-- Seed Team Members
INSERT INTO public.team_members (id, name, role, department_id, department_name, email, instagram, display_order, status)
VALUES
  ('ri', 'Dr. S.M. Navghare', 'Regatta Incharge', 'leadership', 'Secretariat & Executive Leadership', 'smn.appmech@coeptech.ac.in', NULL, 1, 'published'),
  ('rs', 'Yuvraj Fulsoundar', 'Regatta Secretary', 'leadership', 'Secretariat & Executive Leadership', 'fulsoundaryp23.elec@coeptech.ac.in', 'https://instagram.com/yuvrajfulsoundar', 2, 'published'),
  ('rcc', 'Mangesh Patil', 'Regatta Chief Coordinator', 'leadership', 'Secretariat & Executive Leadership', 'patilmangeshguruling03@gmail.com', 'https://instagram.com/mangeshpatil03', 3, 'published'),
  ('wt1', 'Kunal J', 'Lead Web Architect & Systems', 'web-tech', 'Web & Technology Operations', 'tech.regatta@coeptech.ac.in', 'https://github.com/kunalj2558', 1, 'published'),
  ('wt2', 'Aaryan Deshmukh', 'Full-Stack Developer & Cloud Admin', 'web-tech', 'Web & Technology Operations', 'web.regatta@coeptech.ac.in', NULL, 2, 'published'),
  ('ac1', 'Siddhesh Dawange', 'Head of Accounts & Documentation', 'accounts', 'Finance & Documentation', 'siddheshdawange12@gmail.com', 'https://instagram.com/siddhesh_30', 1, 'published'),
  ('d1', 'Harshal Neharkar', 'Design Lead', 'design', 'Creative & Visual Design', 'neharkarharshal25@gmail.com', 'https://instagram.com/harshal_neharkar', 1, 'published'),
  ('esm1', 'Abhinav Ramesh Kadam', 'Head of Equipment & Safety (ESM)', 'esm', 'Equipment & Fleet Safety (ESM)', 'kadamar23.mech@coeptech.ac.in', 'https://instagram.com/abhinav.kadam47', 1, 'published'),
  ('i1', 'Archit Shelar', 'Infrastructure Head', 'infra', 'Infrastructure & River Staging', 'architshelar6@gmail.com', 'https://instagram.com/fr.archit_shelar', 1, 'published')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role;
