# 🎭 COEP Impressions Website — Technical & Architectural Audit
> **Source Scraped:** `https://coepimpressions.org/`  
> **Institution:** COEP Technological University, Pune  
> **Festival:** Impressions (Annual Cultural Festival — "By the Artist, for the Artist")  
> **Analyzed Version:** Impressions '26

---

## 📌 1. Executive Summary of COEP Impressions

COEP Impressions is COEP Technological University's flagship cultural festival. Its website (`coepimpressions.org`) is engineered as a high-engagement, gamified, and retro-cinematic single-page and multi-route web application. Unlike static college fest portals, Impressions incorporates advanced interactive modules: **3D Canvas elements, an AI Chatbot ("Cleo"), a digital vintage Photo Booth, a 3D page-flipping Alumni Book, an interactive Spin-the-Wheel game, a digital Pass Distribution system, and interactive 3D perspective cards**.

---

## ⚙️ 2. Technical Stack & Infrastructure

- **Build Tool & Bundler:** Vite + Rollup
- **Frontend Core:** React 19 / React DOM (Modular code-split with lazy loading)
- **Styling Architecture:** Tailwind CSS + Custom CSS modules + CSS Variables for retro-cinematic lighting
- **3D Graphics & Canvas:** `Three.js` + `@react-three/fiber` (used in interactive 3D visual modules and raycasting)
- **Physics & Motion:** Framer Motion (`layoutId`, spring physics) + Canvas animation loops
- **3D FlipBook Engine:** StPageFlip-inspired custom HTML5 Canvas & 3D WebGL page-curl rendering engine (`getSpread()`, `drawHard()`, `drawSoft()`, `rotateY`)
- **AI / Conversational Layer:** "Cleo" — Festival Assistant with animated sprite sheets (`cleo-idle-sheet.png`, `cleo-phone-sheet.png`, `cleo-peek-wing-sheet.png`) and conversational intent routing
- **Ticketing & Auth:** Pass Distribution Portal with Supabase / Vercel API backend integration and dynamic QR code generation
- **Font Stack Loaded:**
  - *Display / Retro Titles:* Bebas Neue, Big Shoulders Display, Anton, Special Elite, Special Gothic Expanded One, Ultra
  - *Serif & Heritage:* Bodoni Moda, Playfair Display, Cinzel, Instrument Serif, Cormorant Garamond
  - *Handwriting / Accents:* Caveat, Charm, Satisfy, Story Script
  - *Monospace & Interface:* Space Mono, Inter, Google Sans, Montserrat, Oswald

---

## 🗺️ 3. Full Route & Feature Breakdown

| Route / Module | Purpose & User Experience | Technical Implementation |
| :--- | :--- | :--- |
| **`/` (CinemaHome)** | Retro-cinematic landing page with marquee reel, film-ribbon borders, ambient festival sound, and dynamic hero banner. | Custom Canvas + SVG film borders, sound toggle, spring animations. |
| **`/about`** | Festival philosophy, 10-year historical trajectory, theme reveal, and past glory. | Kinetic typography, parallax image layers, and milestone timeline. |
| **`/events`** | Multi-category cultural competitions: Dance, Music, Drama, Fine Arts, Literary, Camera & VFX, and Informal. | **3D Tilt Cards** with mouse-follow perspective (`rotateX`, `rotateY`, `scale3d(1.04)`), bookmarking ("Saved Events"), and registration modals. |
| **`/schedule`** | Multi-day schedule catalog filterable by Day (Day 1, 2, 3), Stage, and Category. | Interactive timeline matrix with real-time status badges ("Happening Now", "Upcoming", "Completed"). |
| **`/proshows`** | Celebrity artist nights, star reveals, concert guidelines, and stage access rules. | High-contrast neon/gold poster cards, teaser countdown, and pass access triggers. |
| **`/pass-distribution`** | End-to-end digital ticketing portal. Students and outsiders claim festival passes. | Secure token validation, QR code renderer, pass status tracking (`hasPass`, `disabled`, `loading`), and download as image/PDF. |
| **`/photo-booth`** | **Virtual Vintage Photo Booth**: Users take or upload pictures, apply branded retro film strips (`strip-1`, `strip-2`, `strip-3`), and download souvenirs. | WebRTC camera access, HTML5 Canvas 2D image transformation, face/frame composition, high-res PNG export. |
| **`/spin-the-wheel`** | **Gamified Lucky Draw**: Users spin an interactive 2D/3D carnival wheel to win festival merchandise, badges, and discounts. | Canvas rotational physics, easing decelerations, confetti particles, local storage state persistence. |
| **`/quiz`** | Interactive festival trivia & pop-culture quiz for audience engagement and leaderboard points. | Timer-based multiple choice engine, score computation, and live reward unlocks. |
| **`/campus-map`** | Interactive 3D/Isometric campus navigation guide highlighting Main Stage, Audis, Food Courtyards, and Helpdesks. | Three.js Raycaster (`Raycaster.camera`), interactive hotspot pins, camera fly-to animations on selection. |
| **`/alumni`** | **3D Realistic FlipBook ("Alumni Book")**: Realistic 3D book where users turn textured paper pages with sound effects to read messages from past batches. | Custom 3D page curl deformation engine (`rotateY`, `clip-path`), multi-page spread rendering. |
| **`/mmi` (Mr & Ms Impressions)** | Flagship personality and talent contest showcase with candidate portfolios, voting rules, and hall of fame. | High-fashion editorial grid, finalist profiles, and voting integration. |
| **`/muskaan`** | Social initiative wing organizing charity drives, school visits, and blood donation camps. | Cause storytelling, impact metrics counter, photo documentary, and volunteer sign-up. |
| **`/team`** | Core committee portfolio directory organized across Secretarial, Events, Logistics, Media, and ESM. | Vertical switchers, card hover states, contact links, and institutional email cards. |
| **`/sponsors`** | Dynamic collaborator showcase categorized from Title down to Beverage & Food partners. | Logo carousel with hover zoom and partnership inquiry modal. |
| **Cleo AI Assistant** | Floating widget on every page. Provides quick prompt suggestions ("Find my vibe", "What's happening?", "Help me register"). | Custom sprite animation state machine, conversational prompt assistant, intent navigation. |

---

## 📊 4. Deep-Dive into Impressions' Best Interactive Features

### 4.1 The Vintage Film-Strip Photo Booth
Users don't just browse; they produce user-generated content (UGC).
- Connects to front camera or file upload.
- Composes 3 vertical photos into a Polaroid / Kodak-style festival frame.
- Automatically brands each photo with the Impressions '26 watermark, festival date, and retro timestamps.
- **Viral Factor:** Thousands of students save and post these directly onto Instagram Stories with the festival hashtag.

### 4.2 Interactive 3D Tilt Cards
- Cards react dynamically to cursor coordinates using `perspective(700px) rotateX(...) rotateY(...) scale3d(1.04, 1.04, 1.04)`.
- Smooth spring physics (`stiffness: 240, damping: 26, mass: 0.9`).
- Cards tilt with metallic sheen reflection highlights that move across the surface.

### 4.3 Realistic 3D FlipBook for Alumni
- Instead of a generic list of quotes, Impressions built a tactile, skeuomorphic 3D book.
- Realistic paper drag, page turn shadow, corner curling, and hard-cover vs soft-page physics.

### 4.4 Gamified Spin-the-Wheel & Quiz
- Keeps visitors on the website longer (increasing dwell time).
- Drives excitement leading up to fest days with daily spins and merchandise rewards.

### 4.5 Digital Pass Distribution Engine
- Eliminates physical paper tickets.
- Centralized verification with student PRN / institutional email.
- Instant QR code pass generation that security volunteers scan at the gates.

---

## ⚖️ 5. Comparison: Regatta 98th Website vs. COEP Impressions

| Metric / Dimension | 98th COEP Regatta (`regatta.coepboatclub.com`) | COEP Impressions (`coepimpressions.org`) | Key Takeaway for 99th Regatta |
| :--- | :--- | :--- | :--- |
| **Scope & Depth** | 1 Landing Page + 1 Gallery Route. Very compact. | 15+ dedicated routes and deep interactive subpages. | 99th Regatta needs dedicated hubs for Events, River Guide, Passes, and Logbook. |
| **Gamification** | None. Purely informational. | High: Spin the Wheel, Pop Quiz, Photo Booth. | Regatta can gamify rowers' trivia, Mashaal fortune spins, and pass unlocks. |
| **Ticketing & Passes** | None. Spectators arrived informally. | Full Pass Distribution system with QR verification. | Crucial for Regatta's 12,000+ crowd control on the riverbank! |
| **Maps & Venue Guide** | Plain text address string. | Interactive 3D Campus Map with clickable hotspots. | Regatta desperately needs an **interactive Mula River Nautical Chart**! |
| **Alumni Experience** | Single email/phone contact. | Realistic 3D interactive page-turn Alumni Book. | Regatta has 99 years of rich alumni rowers; a 3D Centenary Logbook is perfect! |
| **Interactive Cards** | Simple Framer Motion hover zoom. | Real 3D physics-based cursor tilt & metallic glint. | Regatta can render 3D polished wooden scull/carbon fiber card textures. |
| **AI / Interactive Guide** | None. | "Cleo" AI Assistant with animated sprite sheets. | Regatta can introduce **"The Coxswain AI" / "Captain Mula"** to guide visitors. |
| **UGC & Social Sharing** | None. | In-browser Photo Booth generating branded strips. | Regatta can build a **"Mashaal & Oar Digital Photo Strip"** generator! |
| **Tone & Aesthetic** | Elegant, minimalist editorial. | Bold, expressive, retro-cinematic, playful. | 99th Regatta should combine epic prestige ("Forged in Glory") with Impressions' interactive firepower. |

---
*Generated for the COEP Boat Club Web Engineering Team.*
