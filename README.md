# 🏆 99th COEP Boat Club Regatta Web Platform
## *FORGED IN GLORY — A LEGACY BEYOND TIME*
### Established 1928 • India's Oldest College Festival • COEP Technological University, Pune

---

## 📌 1. Project Overview

This is the production-grade, immersive web platform for the **99th COEP Boat Club Regatta** (the penultimate edition leading to the historic **100th Centenary**). 

Engineered with **React 19 + Vite 6 + TypeScript + Tailwind CSS v4**, this application blends world-class collegiate sporting prestige with interactive 3D WebGL environments, skeuomorphic nautical storytelling, digital pass generation, community engagement, and a dedicated administrative console.

---

## 🌟 2. Key Modules & Implemented Features

### 🌊 A. The Mula River Nocturne (Hero Experience)
- **3D Procedural Water Canvas:** Real-time animated river mesh with wave kinematics, lighting reflections, floating golden embers, and a racing scull silhouette gliding smoothly across the water.
- **Performance & Mobile Resilience:** Automatic device capability detection with graceful animated CSS fallback for mobile or low-spec devices so 3D never blocks initial load.
- **Monumental Typography & Live Countdown:** Responsive display type highlighting *“FORGED IN GLORY — A Legacy Beyond Time”* and a live countdown to Regatta Day (Asia/Kolkata timezone).
- **Sound Design & Ambience:** Interactive river & flame ambient audio toggle built using the Web Audio API without external asset dependencies.

### 🤖 B. Rowan AI Assistant (Digital Coxswain)
- Floating nautical mascot assistant stationed on every page.
- Grounded strictly in approved Boat Club data (schedule, boat specifications, pass instructions, event rules, and historical records).
- Quick prompt pills, conversational state machine, audio toggle, and history management.

### 🛶 C. Interactive Signature Events & 3D Boat Cards (`/events`)
- Detailed breakdown of the **5 Signature Events**: *Mashaal Dance, Kayak Ballet, Shell Games, Punt Formations, Telematches, and Arrow Formation*.
- 3D hover tilt perspective cards with craft dimensions, weight, stroke rates, and rules.
- Interactive **Technical Specifications Modal** with safety guidelines and origin notes.

### ⏱️ D. Timezone-Aware Schedule Engine (`/schedule`)
- Interactive **Day Regatta (09:00 - 17:00)** vs **Night Regatta (18:30 - 22:00)** filter.
- Real-time event status badges (*Happening Now*, *Upcoming*, *Completed*).
- Instant search by race title, category, or river venue.

### 🎟️ E. Digital Spectator Boarding Pass Generator (`/passes`)
- Generates luxury gold-foil digital passes with unique serial numbers (`REG99-ML-XXXX`).
- Real-time client-side QR code generation with encrypted verification payloads.
- **1-Click Download as PNG** rendered via HTML5 Canvas.
- Built-in **Gate Volunteer Verification Portal** to validate passes at venue gates.

### 🗺️ F. Interactive Mula River Course Map (`/rivercourse`)
- Interactive aquatic coordinate map showing the 500m sprint track, starting pontoons, historic Boathouse, Judges Tower, Enclosures A/B, and parking areas.
- Category filters (*Racing, Spectator, Facility, Historic*).
- Landmark popovers and an accessible screen-reader table.

### 🚤 G. Interactive Boat Garage (`/boats`)
- Inspect 6 naval classes: Single Scull (1x), Double Scull (2x), Coxed Four (4+), Traditional Punt, Kayak (K1/K2), and the Sacred Mashaal Vessel.
- Interactive component inspection nodes (Sliding seat rails, carbon outriggers, bamboo poles, torch brackets).
- Real hydrodynamic metrics: length, weight, speed in km/h, and crew roles.

### 📖 H. The Logbook of Legends (`/legacy`)
- Skeuomorphic antique nautical logbook with brass corner brackets and parchment pages.
- Chapter navigation from the **1928 founding**, the **1944 inception of Mashaal**, the **Olympic rowers era**, the **Limca Book of Records certification**, to the **99th Centenary Gateway**.
- Previous/Next page flipping controls.

### 🧭 I. The Coxswain's Compass & Quiz (`/quiz`)
- Interactive spinning brass nautical helm with rotational physics.
- 5-question regatta trivia challenge with live score calculation and commemorative digital title unlocks.

### 👥 J. Committee Directory (`/team`)
- Complete verified roster of 29 student leaders and faculty across 16 functional verticals (Executive Leadership, Races, Safety, VFX, Media, Design, Infrastructure, etc.).
- Instant search and vertical category tabs with verified `@coeptech.ac.in` contacts.

### 🤝 K. Sponsorship Hub & Inquiries (`/partners`)
- Tiered partner grid: Title, Chief, Associate, Excellence, Stability, and Media Partners.
- Downloadable 99th Regatta Corporate Partnership Deck.
- Validated Corporate Inquiry Form with live submission feedback.

### 📸 L. Media Hub & Lightbox (`/gallery`)
- Filterable media grid (*Mashaal Dance, Kayak Ballet, Shell Races, Punt Formations, Crowd, Historical*).
- High-res fullscreen Lightbox with captions and video modal support.

### 🌿 M. Project Jaldoot (`/jaldoot`) & Memories Wall (`/memories`)
- Mula River ecological metrics (hyacinth cleared, water quality audit, para-rowing clinics).
- Volunteer enrollment form for river stewardship.
- Community memory tribute wall with real-time story submission.

### 🛡️ N. Protected Admin Control Centre (`/admin`)
- Overview metrics: Published Events, Issued Passes, Volunteer Registrations, and Inquiries.
- **Events Manager:** Create, view, edit, and delete programme entries.
- **Pass Manager:** Search, inspect, and revoke spectator passes.
- **Inquiries Console:** Review corporate sponsorship proposals with direct email reply.
- **Global Settings:** Configure countdown target date and festival theme.

### ⚡ O. Backend REST API (`server/`)
- Node.js + Express + TypeScript server providing health checks, pass verification, ticket issuance, and corporate inquiry capture.

---

## 🚀 3. How to Run Locally

### Prerequisites
- Node.js 18+ or 20+
- npm (Node Package Manager)

### Step 1: Run the Frontend (React + Vite)
```bash
# Navigate to the Project folder
cd D:\Deksto-1\Desktop\Hackthons\Projects\boat_club_reggata\Project

# Run the development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Step 2: Build for Production
```bash
npm run build
```
This generates the optimized, production-ready bundle in `dist/`.

### Step 3: Run the Backend API (Optional)
```bash
cd D:\Deksto-1\Desktop\Hackthons\Projects\boat_club_reggata\Project\server
npm install
npm run dev
```
The Express API runs at [http://localhost:4000](http://localhost:4000).

---

## 🎨 4. Design System Tokens

| Token | Hex Value | Application |
| :--- | :--- | :--- |
| **Obsidian** | `#060709` | Deepest background / night void |
| **River Abyss** | `#0D0E12` | Card & surface backdrops |
| **Molten Gold** | `#D4AF37` | Headings, active states, borders |
| **Champagne Gold** | `#F0D98A` | Subtitles, highlighted values |
| **Mashaal Ember** | `#FF4500` | Torches, live events, countdown badges |
| **Water Cyan** | `#38BDF8` | Hydrodynamic accents & river pins |
| **Steel** | `#94A3B8` | Body text & legibility |

---
*Developed for the 99th COEP Boat Club Regatta Organizing Committee.*
