# 🛠️ 99th COEP Regatta — Developer & Customization Guide
> **Theme:** *“FORGED IN GLORY — A LEGACY BEYOND TIME”*  
> **Repository Location:** `D:\Deksto-1\Desktop\Hackthons\Projects\boat_club_reggata\Project`

---

## 🌓 1. Light Theme & Dark Theme System

The website now has a **fully reactive Light & Dark Theme** engine:
- **Toggle Location:** Both in the desktop navigation bar (right side next to links) and inside the mobile drawer menu.
- **Persistence:** Persisted in the visitor's `localStorage ('regatta_theme')` and automatically respects system OS preferences.
- **Theme Palette:**
  - **Dark Mode (Default):** Deep Obsidian (`#060709`), River Abyss (`#0D0E12`), Molten Gold (`#D4AF37`), Champagne (`#F0D98A`), and Mashaal Ember (`#FF4500`).
  - **Light Mode:** Warm Linen & Parchment (`#FAF8F5`, `#F2ECE0`), Burnished Bronze (`#B38118`), Deep Amber (`#7D5706`), and Crisp Slate text (`#0F172A`).
- **Files Controlling The Theme:**
  - `src/context/ThemeContext.tsx` — Context provider and `useTheme()` hook.
  - `src/index.css` — CSS variables (`:root, html.dark` vs `html.light`) and `@theme` mappings.
  - `src/components/navigation/Navbar.tsx` — Sun/Moon interactive toggle buttons.

---

## 📂 2. Where to Add Your Real Content & Assets ("Your Stuffs")

Here is the exact file-by-file directory roadmap showing where to replace placeholder data with your real 99th Regatta assets:

```
Project/
├── public/                                      <-- ALL STATIC MEDIA (Images, Logos, Videos)
│   ├── favicon.png                              <-- Regatta browser tab icon
│   ├── logo-white.png                           <-- Regatta crest (Dark mode)
│   ├── logo-black.png                           <-- Regatta crest (Light mode)
│   ├── events/                                  <-- 5 Signature Performance Photos
│   │   ├── mashaal.jpg
│   │   ├── kayak.jpg
│   │   ├── shell.jpg
│   │   ├── punt.jpg
│   │   ├── telematches.jpg
│   │   └── arrow.jpg
│   ├── team/                                    <-- Core Committee Photos (16 Verticals)
│   │   ├── ri.jpg (Regatta Incharge)
│   │   ├── rs.jpg (Regatta Secretary)
│   │   ├── rcc.jpg (Chief Coordinator)
│   │   └── ... (d1.jpg, esm1.jpg, etc.)
│   ├── gallery/                                 <-- High-Res Event Photos (1.jpg to 35.jpg)
│   └── sponsors/                                <-- Sponsor Logos (img1.jpg to img22.jpg)
│
└── src/
    └── data/
        └── regattaData.ts                       <-- MASTER CONFIGURATION & CONTENT FILE
```

---

## 📝 3. File-by-File Content Customization Guide

### A. Changing the Festival Countdown, Venue & Theme
**File:** `src/data/regattaData.ts` (Lines 3–13)
```typescript
export const REGATTA_METADATA = {
  edition: '99th',
  editionNumber: 99,
  theme: 'FORGED IN GLORY',
  tagline: 'A Legacy Beyond Time',
  establishedYear: 1928,
  targetDate: '2027-02-15T17:00:00+05:30', // <-- UPDATE REAL FESTIVAL DATE/TIME HERE
  venue: 'COEP Boat Club, Mula River, Shivajinagar, Pune 411005',
  attendance: '12,000+ Spectators',
  record: "Recognized in the Limca Book of Records as India's Oldest College Festival",
  motto: 'Glory is not inherited. It is forged through generations.',
};
```

---

### B. Updating Signature Events & Boat Rules
**File:** `src/data/regattaData.ts` -> `SIGNATURE_EVENTS`
Edit or add rules, boat length, hull weight, and stroke rates for:
- `mashaal-dance`
- `kayak-ballet`
- `shell-games`
- `punt-formation`
- `telematches`
- `arrow-formation`

---

### C. Updating the Race Timetable & Schedule
**File:** `src/data/regattaData.ts` -> `SCHEDULE_DATA`
```typescript
{
  id: 'sch-10',
  time: '08:30 PM',                        // <-- Race / Performance start time
  title: 'THE MASHAAL DANCE',              // <-- Event title
  category: 'Signature Climax',
  venue: 'Central Waters',
  period: 'Night',                         // <-- 'Day' or 'Night'
  status: 'upcoming',                      // <-- 'upcoming' | 'live' | 'completed'
  description: 'Pitch darkness gives way to the sacred flame torches gliding upon the water.'
}
```

---

### D. Updating Committee Members (16 Verticals)
**File:** `src/data/regattaData.ts` -> `COMMITTEE_MEMBERS`
Update the student leads for each department:
```typescript
{
  id: 'rs',
  name: 'Yuvraj Fulsoundar',               // <-- Student Name
  role: 'Regatta Secretary',               // <-- Designation
  department: 'Executive Leadership',
  departmentId: 'leadership',
  email: 'fulsoundaryp23.elec@coeptech.ac.in', // <-- Official Institutional Email
  instagram: 'https://instagram.com/yuvrajfulsoundar'
}
```

---

### E. Adding Real Sponsors & Partners
**File:** `src/data/regattaData.ts` -> `SPONSORS_DATA`
```typescript
{
  id: 'sp-1',
  name: 'Maharashtra Maritime Board',
  tier: 'Title Partner',                   // <-- 'Title' | 'Chief' | 'Associate' | 'Excellence' | 'Media'
  logoText: 'MMDB',
  description: 'Promoting aquatic sports and maritime heritage across Maharashtra.'
}
```

---

### F. Updating Mula River Map Landmarks & Spectator Gates
**File:** `src/data/regattaData.ts` -> `RIVER_LANDMARKS`
Configure the map pin coordinates (`x` and `y` percentages from 0 to 100), access instructions, and facilities (Parking, First Aid, VIP Stand, Finish Line, Boathouse).

---

### G. Customizing Rowan AI Assistant's Answers
**File:** `src/components/rowan/RowanAssistant.tsx` -> `generateRowanReply()`
Add custom keywords (e.g., parking, food stalls, chief guest, pass cost) so Rowan provides instant, accurate answers to visitors!

---

### H. Backend & Database Integration (Optional)
**File:** `server/src/index.ts`
- If you wish to connect a live **MongoDB** or **PostgreSQL** database for saving passes or inquiries, configure your DB connection inside `server/src/index.ts`.
- Environment variables belong in `server/.env`.

---

## ⚡ 4. Fast Commands Cheat Sheet

| Action | Command |
| :--- | :--- |
| **Start Frontend** | `cd Project && npm run dev` |
| **Build for Production** | `cd Project && npm run build` |
| **Type Check** | `cd Project && npm run type-check` |
| **Start Express Backend** | `cd Project/server && npm run dev` |

---
*Created for the 99th COEP Boat Club Regatta Organizing Committee.*
