# 99TH COEP REGATTA — ARCHITECTURE REPORT
## Milestone 1: Repository Audit & Foundation

---

## 1. Repository Audit Results

**Finding: The `Project` directory was completely empty.** Zero files, zero existing code.

This means:
- There are no existing React components to preserve.
- There are no existing routes, layouts, or stylesheets.
- There is no existing backend, admin, or data model.
- The project begins from a clean foundation.

**Decision: Scaffold a fresh React + Vite + TypeScript project** following the exact architecture specified in the development blueprint.

---

## 2. Current Implementation Assessment (Milestone 1 Complete)

### What Has Been Created

| Category | Files | Status |
| :--- | :--- | :--- |
| **Build Configuration** | `package.json`, `tsconfig.json`, `vite.config.ts`, `vite-env.d.ts`, `index.html` | ✅ Complete |
| **Design System CSS** | `src/index.css` — Full token system (Obsidian, Gold, Ember, Steel, Water palettes), typography, gradients, glow effects, scrollbar, reduced motion | ✅ Complete |
| **Entry Point** | `src/main.tsx`, `src/App.tsx` — StrictMode, BrowserRouter, lazy-loaded routes | ✅ Complete |
| **Layout** | `src/layouts/PublicLayout.tsx` — Navbar + Outlet + Footer | ✅ Complete |
| **Navigation** | `src/components/navigation/Navbar.tsx` — Sticky, glassmorphic, mobile drawer, animated active indicator | ✅ Complete |
| **Footer** | `src/components/navigation/Footer.tsx` — Brand, links, socials, contact, copyright | ✅ Complete |
| **UI Components** | `Button.tsx`, `SectionHeader.tsx`, `PageWrapper.tsx`, `LoadingScreen.tsx` | ✅ Complete |
| **Utilities** | `src/lib/utils.ts` — `cn()` classname merger | ✅ Complete |
| **Homepage** | Full hero (countdown, theme, CTAs), About section, Events preview grid | ✅ Complete |
| **Page Stubs (14 routes)** | Legacy, Events, Schedule, RiverCourse, Boats, Team, Partners, Gallery, Memories, Jaldoot, Passes, Quiz, Contact, 404 | ✅ Complete |

### Routes Implemented

```
/               → HomePage (Hero + About + Events Preview)
/legacy         → LegacyPage (Logbook of Legends)
/events         → EventsPage (Events & Races)
/schedule       → SchedulePage (Day & Night Programme)
/rivercourse    → RiverCoursePage (Interactive Venue Map)
/boats          → BoatsPage (Boat Garage / Fleet)
/team           → TeamPage (Committee Directory)
/partners       → PartnersPage (Sponsorship Hub)
/gallery        → GalleryPage (Media Hub)
/memories       → MemoriesPage (Community Voices)
/jaldoot        → JaldootPage (Conservation & Community)
/passes         → PassesPage (Digital Spectator Pass)
/quiz           → QuizPage (Coxswain's Compass)
/contact        → ContactPage (Inquiry & Contact)
*               → NotFoundPage (404)
```

---

## 3. Project Directory Structure

```
Project/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vite-env.d.ts
└── src/
    ├── main.tsx                          # App entry point
    ├── App.tsx                           # Router with lazy-loaded routes
    ├── index.css                         # Design system tokens & base styles
    ├── lib/
    │   └── utils.ts                      # Utility functions (cn)
    ├── layouts/
    │   └── PublicLayout.tsx              # Public shell (Navbar + Footer)
    ├── components/
    │   ├── navigation/
    │   │   ├── Navbar.tsx                # Sticky nav with mobile drawer
    │   │   └── Footer.tsx                # Site-wide footer
    │   └── ui/
    │       ├── Button.tsx                # Design system button
    │       ├── SectionHeader.tsx         # Section header with kicker
    │       ├── PageWrapper.tsx           # Page transition wrapper
    │       └── LoadingScreen.tsx         # Suspense fallback loader
    └── pages/
        ├── HomePage.tsx                  # Full hero + about + events
        ├── LegacyPage.tsx
        ├── EventsPage.tsx
        ├── SchedulePage.tsx
        ├── RiverCoursePage.tsx
        ├── BoatsPage.tsx
        ├── TeamPage.tsx
        ├── PartnersPage.tsx
        ├── GalleryPage.tsx
        ├── MemoriesPage.tsx
        ├── JaldootPage.tsx
        ├── PassesPage.tsx
        ├── QuizPage.tsx
        ├── ContactPage.tsx
        └── NotFoundPage.tsx
```

---

## 4. Planned Directory Structure (Full Build)

```
Project/
├── public/                              # Static assets
│   ├── favicon.png
│   ├── og-image.jpg
│   └── models/                          # 3D boat models (glTF/GLB)
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── api.ts                       # API client (fetch wrapper)
│   │   └── constants.ts                 # Shared constants
│   ├── hooks/
│   │   ├── useCountdown.ts
│   │   ├── useMediaQuery.ts
│   │   ├── useReducedMotion.ts
│   │   └── useApi.ts
│   ├── stores/
│   │   ├── authStore.ts                 # Zustand admin auth store
│   │   └── settingsStore.ts             # Site settings store
│   ├── types/
│   │   ├── event.ts
│   │   ├── team.ts
│   │   ├── sponsor.ts
│   │   ├── pass.ts
│   │   ├── gallery.ts
│   │   └── api.ts
│   ├── layouts/
│   │   ├── PublicLayout.tsx
│   │   └── AdminLayout.tsx
│   ├── components/
│   │   ├── navigation/
│   │   ├── ui/
│   │   ├── hero/                        # 3D hero scene components
│   │   ├── events/                      # Event cards, filters
│   │   ├── schedule/                    # Day/Night toggle, timeline
│   │   ├── legacy/                      # Logbook, timeline, chapters
│   │   ├── boats/                       # 3D viewer, specs
│   │   ├── rivercourse/                 # Map, markers, popovers
│   │   ├── gallery/                     # Masonry, lightbox, filters
│   │   ├── team/                        # Member cards, filters
│   │   ├── passes/                      # Pass form, preview, QR
│   │   ├── rowan/                       # AI assistant widget
│   │   └── admin/                       # Admin-specific components
│   └── pages/
│       ├── (all public pages)
│       └── admin/
│           ├── AdminDashboard.tsx
│           ├── AdminEvents.tsx
│           ├── AdminTeam.tsx
│           ├── AdminGallery.tsx
│           ├── AdminPasses.tsx
│           ├── AdminSponsors.tsx
│           ├── AdminLegacy.tsx
│           ├── AdminSettings.tsx
│           └── AdminLogin.tsx
├── server/                              # Backend (Node.js + Express + TS)
│   ├── src/
│   │   ├── index.ts                     # Server entry
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── services/
│   │   ├── validators/
│   │   └── utils/
│   ├── package.json
│   └── tsconfig.json
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## 5. Missing Functionality (Prioritised Backlog)

### Phase 2 — Interactive Experiences (Next)
- [ ] 3D Hero Scene with water shader, embers, boat silhouettes (React Three Fiber)
- [ ] 3D Hero static fallback for mobile / low-performance devices
- [ ] Interactive event cards with 3D tilt perspective
- [ ] Day / Night schedule toggle with real-time status badges

### Phase 3 — Data-Driven Features
- [ ] Backend API (Node + Express + MongoDB)
- [ ] Admin authentication and role-based access
- [ ] Admin dashboard with CRUD for all entities
- [ ] Dynamic events, schedule, team, sponsors, gallery pages

### Phase 4 — Premium Interactions
- [ ] Legacy / Logbook interactive page-turning component
- [ ] Interactive Mula River course map with clickable landmarks
- [ ] 3D boat inspection garage (Rotate, zoom, component inspection)
- [ ] Rowan AI assistant with predefined Q&A and navigation

### Phase 5 — Engagement Features
- [ ] Digital Spectator Pass generator (Form, QR, download)
- [ ] Pass verification page and backend service
- [ ] Coxswain's Compass gamification wheel
- [ ] Memories community submission and moderation
- [ ] Jaldoot volunteer registration

### Phase 6 — Production Hardening
- [ ] SEO metadata, sitemap, robots, Open Graph
- [ ] Automated testing (Vitest unit, Playwright E2E)
- [ ] Performance optimisation (lazy 3D, code splitting, image formats)
- [ ] Accessibility audit (keyboard nav, ARIA, contrast)
- [ ] Deployment documentation

---

## 6. Dependency Audit

| Package | Purpose | Version |
| :--- | :--- | :--- |
| `react` / `react-dom` | UI framework | ^19.1.0 |
| `react-router-dom` | Client-side routing | ^7.6.2 |
| `framer-motion` | Animations & transitions | ^12.12.1 |
| `@react-three/fiber` + `drei` + `three` | 3D hero & boat garage | ^9 / ^10 / ^0.175 |
| `lucide-react` | Icon library | ^0.513 |
| `clsx` | Classname utility | ^2.1 |
| `zustand` | State management | ^5.0 |
| `date-fns` / `date-fns-tz` | Date handling (Asia/Kolkata) | ^4.1 / ^3.2 |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Form validation | Latest |
| `qrcode` | QR code generation for passes | ^1.5 |
| `html2canvas` | Pass PNG export | ^1.4 |
| `tailwindcss` v4 + `@tailwindcss/vite` | Styling | ^4.1 |
| `vite` | Build tool | ^6.3 |
| `typescript` | Type safety | ~5.8 |
| `vitest` / `@testing-library/react` | Testing | ^3.2 / ^16.3 |

---

## 7. Development Roadmap

```
Milestone 1 ✅  Repository Audit + Foundation Scaffold
                 → Config, design system, routing, layout, all page stubs, homepage hero

Milestone 2     3D Hero Scene + Interactive Event Cards
                 → React Three Fiber water scene, ember particles, boat silhouettes
                 → 3D tilt cards for signature events
                 → Static fallback for mobile

Milestone 3     Backend API Foundation
                 → Express + MongoDB models + auth + admin CRUD
                 → Events, Team, Sponsors, Gallery, Settings APIs

Milestone 4     Data-Driven Public Pages
                 → Events, Schedule, Team, Partners, Gallery pages consuming API
                 → Day/Night toggle, search, filters

Milestone 5     Admin Control Centre
                 → Protected /admin routes
                 → Dashboard, entity managers, settings panel

Milestone 6     Legacy Logbook + River Course Map
                 → Interactive page-turn component
                 → Venue map with landmark pins

Milestone 7     Digital Pass + Gamification
                 → Pass generation, QR, download, verification
                 → Coxswain's Compass wheel

Milestone 8     Rowan AI + Community Features
                 → AI assistant widget with predefined Q&A
                 → Memories submissions, Jaldoot volunteer form

Milestone 9     Production Hardening
                 → Testing, SEO, accessibility, performance, deployment
```

---

*This report was generated as part of Milestone 1. The project is now runnable with `npm run dev`.*
