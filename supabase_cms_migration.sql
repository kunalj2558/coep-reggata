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
  ('leadership', 'Secretariat & Executive Leadership', 'Core university administration, Incharge, Secretary, and Chief Coordinator', 1),
  ('web-tech', 'Web & Technology Operations', 'Digital architecture, live passes, 3D fleet simulation, and CMS infrastructure', 2),
  ('events', 'Events & Water Races', 'Races, heats, competitive fixtures, and rowing coordination', 3),
  ('sponsorship', 'Sponsorship & Partnerships', 'Corporate relationships, industrial partners, and tier hospitality', 4),
  ('accounts', 'Finance & Documentation', 'Budgeting, vendor auditing, financial governance, and records', 5),
  ('infra', 'Infrastructure & River Staging', 'Pontoons, river staging, sound stages, and spectator barricades', 6),
  ('esm', 'Equipment & Fleet Safety (ESM)', 'Maintenance, safety protocols, and gear check for 80+ racing shells', 7),
  ('design-vfx', 'Creative Design & VFX', 'Visual identity, graphic direction, lighting, and video editing', 8),
  ('media', 'Media & Public Relations', 'Press broadcasting, television coverage, and digital social channels', 9),
  ('refreshment', 'Hospitality & Refreshments', 'Catering, crew nutrition, and guest hospitality management', 10),
  ('purchase', 'Purchase & Procurement', 'Material procurement, race day essentials, and logistics', 11),
  ('aog', 'Alumni & Outreach (AOG)', 'Alumni guild relationships, outreach, and centenary networks', 12)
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

-- ====================================================================
-- SEED DATA: TEAM MEMBERS (Ordered: Incharge, Secretary, Chief Coordinator, Web & Tech Head, etc.)
-- ====================================================================
INSERT INTO public.team_members (id, name, role, department_id, department_name, email, image, display_order, status)
VALUES
  -- 1. Executive Leadership
  ('ri', 'Dr. S.M. Navghare', 'Regatta Incharge', 'leadership', 'Secretariat & Executive Leadership', 'smn.appmech@coeptech.ac.in', NULL, 1, 'published'),
  ('rs', 'Sanket Khedkar', 'Regatta Secretary', 'leadership', 'Secretariat & Executive Leadership', 'sanketkhedkar9767@gmail.com', 'https://kommodo.ai/i/tgWBibBk5GaUaOPGzz4X', 2, 'published'),
  ('rcc', 'Utkarsh More', 'Regatta Chief Coordinator', 'leadership', 'Secretariat & Executive Leadership', NULL, NULL, 3, 'published'),

  -- 2. Web & Technology Operations
  ('wt1', 'Kunal Jadhav', 'Head of Web and Tech', 'web-tech', 'Web & Technology Operations', 'kunaljadhav4222@gmail.com', NULL, 4, 'published'),

  -- 3. Events & Water Races
  ('er1', 'Vaishnavi G. Kekan', 'Events & Races Head', 'events', 'Events & Water Races', 'Vaishnavikekan1111@gmail.com', 'https://kommodo.ai/i/PvAgJ8h911WdF9WkJ8zO', 5, 'published'),
  ('er2', 'Rohit Naikwade', 'Events & Races Head', 'events', 'Events & Water Races', 'rohitnaikwade59@gmail.com', 'https://kommodo.ai/i/drXzBR7uGIrgccFKdaEF', 6, 'published'),

  -- 4. Sponsorship & Corporate Relations
  ('sp1', 'Shravni Shinde', 'Sponsorship Head', 'sponsorship', 'Sponsorship & Partnerships', 'shravnis243@gmail.com', 'https://kommodo.ai/i/j2pV2E8Xa7N3k4re2mlq', 7, 'published'),
  ('sp2', 'Shreya Garje', 'Sponsorship Head', 'sponsorship', 'Sponsorship & Partnerships', 'shreyagarje1512@gmail.com', 'https://drive.google.com/file/d/1AenEoVfHAj1NG6lpGzjxVdXKFL-VxLAN/view?usp=drive_link', 8, 'published'),
  ('sp3', 'Kanak Chavan', 'Sponsorship Head', 'sponsorship', 'Sponsorship & Partnerships', 'kanakchavan19@gmail.com', 'https://drive.google.com/file/d/1o_qpBmps1r-4fsh7H-eKEWyY1-bArCk9/view?usp=drivesdk', 9, 'published'),

  -- 5. Finance & Documentation
  ('ac1', 'Sanket Rokade', 'Accounts and Documentation Head', 'accounts', 'Finance & Documentation', 'sanketrokadepatil@gmail.com', 'https://kommodo.ai/i/Mchb9a4KpFFKS2j3KjHs', 10, 'published'),
  ('ac2', 'Sahil Mulay', 'Accounts and Documentation Head', 'accounts', 'Finance & Documentation', 'sahilmulay9088@gmail.com', 'https://kommodo.ai/i/VHAcgPlc5jWaXBL8PxD0', 11, 'published'),

  -- 6. Infrastructure & River Staging
  ('inf1', 'Deep More', 'Infra Head', 'infra', 'Infrastructure & River Staging', 'deepmorepatil@gmail.com', 'https://drive.google.com/file/d/1Lm1At0SZPPWqAYX04TdDI1twXmBbO_9T/view?usp=drivesdk', 12, 'published'),
  ('inf2', 'Suyog Sawant', 'Infrastructure Head', 'infra', 'Infrastructure & River Staging', 'suyogsawant091@gmail.com', 'https://kommodo.ai/i/aR5zhebTjbjknkPEYdCw', 13, 'published'),

  -- 7. Equipment, Safety & Fleet (ESM)
  ('esm1', 'Om Kolape', 'Safety Head', 'esm', 'Equipment & Fleet Safety (ESM)', 'omkolape2005@gmail.com', 'https://kommodo.ai/i/jC4ZtcbDM7iqeXB7kNxD', 14, 'published'),
  ('esm2', 'Sahil Sabale', 'ESM Head', 'esm', 'Equipment & Fleet Safety (ESM)', 'sahilsabale16@gmail.com', 'https://kommodo.ai/i/hbfMCbusKKj3HWNb6SxS', 15, 'published'),
  ('esm3', 'Omkar Kekan', 'ESM Head', 'esm', 'Equipment & Fleet Safety (ESM)', NULL, NULL, 16, 'published'),

  -- 8. Creative Design & VFX
  ('des1', 'Dhananjay Jire', 'Design Head', 'design-vfx', 'Creative Design & VFX', 'dhananjaym14821@gmail.com', NULL, 17, 'published'),
  ('vfx1', 'Sahil Gade', 'VFX Head', 'design-vfx', 'Creative Design & VFX', 'gadesahil202@gmail.com', NULL, 18, 'published'),
  ('vfx2', 'Soham Tonape', 'VFX Head', 'design-vfx', 'Creative Design & VFX', 'sohamtonape0@gmail.com', 'https://drive.google.com/file/d/1bcW_RxOqWpVGOQxXqMniF8Q7IfUeQJDi/view?usp=sharing', 19, 'published'),

  -- 9. Media & Public Relations
  ('med1', 'Nandini Tayade', 'Media Head', 'media', 'Media & Public Relations', 'nandinitayade2006@gmail.com', NULL, 20, 'published'),
  ('med2', 'Aditya Thube', 'Media Head', 'media', 'Media & Public Relations', 'adiryathube11723@gmail.com', 'https://kommodo.ai/i/Z2YtiLalGsvpr95wi50U', 21, 'published'),

  -- 10. Hospitality & Refreshments
  ('ref1', 'Om Haral', 'Refreshment Head', 'refreshment', 'Hospitality & Refreshments', 'omharal8@gmail.com', 'https://drive.google.com/file/d/1euReTOoReAuQeJnNUcofxEtGrisMB4s_/view?usp=drivesdk', 22, 'published'),
  ('ref2', 'Siddhesh Honde', 'Refreshment Head', 'refreshment', 'Hospitality & Refreshments', 'siddheshhonde68@gmail.com', 'https://kommodo.ai/i/vEoGPRJgZEs0whWQIq1C', 23, 'published'),
  ('ref3', 'Suraj Thete', 'Refreshment Head', 'refreshment', 'Hospitality & Refreshments', 'surajthete2006@gmail.com', NULL, 24, 'published'),

  -- 11. Purchase & Logistics
  ('pur1', 'Atharv Gadekar', 'Purchase Head', 'purchase', 'Purchase & Procurement', 'atharv9734@gmail.com', 'https://kommodo.ai/i/UN8UfhqrFqVvRkzBA271', 25, 'published'),

  -- 12. Alumni & Outreach (AOG)
  ('aog1', 'Samiksha Teke', 'AOG Head', 'aog', 'Alumni & Outreach (AOG)', NULL, 'https://kommodo.ai/i/wYPC09W8pHycwDIhNZnx', 26, 'published')
ON CONFLICT (id) DO UPDATE SET 
  name = EXCLUDED.name, 
  role = EXCLUDED.role, 
  department_id = EXCLUDED.department_id,
  department_name = EXCLUDED.department_name,
  email = EXCLUDED.email,
  image = EXCLUDED.image,
  display_order = EXCLUDED.display_order;
