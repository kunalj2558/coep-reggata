import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import LoadingScreen from './components/ui/LoadingScreen';
import WaterRippleEffect from './components/ui/WaterRippleEffect';
import { AdminAuthProvider } from './context/AdminAuthContext';
import AdminProtectedRoute from './components/admin/AdminProtectedRoute';

// Lazy-loaded public pages
const HomePage = lazy(() => import('./pages/HomePage'));
const LegacyPage = lazy(() => import('./pages/LegacyPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const RiverCoursePage = lazy(() => import('./pages/RiverCoursePage'));
const BoatsPage = lazy(() => import('./pages/BoatsPage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));
const PartnersPage = lazy(() => import('./pages/PartnersPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const MemoriesPage = lazy(() => import('./pages/MemoriesPage'));
const JaldootPage = lazy(() => import('./pages/JaldootPage'));
const PassesPage = lazy(() => import('./pages/PassesPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Lazy-loaded admin CMS pages
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminEvents = lazy(() => import('./pages/admin/AdminEvents'));
const AdminSchedule = lazy(() => import('./pages/admin/AdminSchedule'));
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery'));
const AdminTeams = lazy(() => import('./pages/admin/AdminTeams'));
const AdminPartners = lazy(() => import('./pages/admin/AdminPartners'));
const AdminMedia = lazy(() => import('./pages/admin/AdminMedia'));
const AdminPasses = lazy(() => import('./pages/admin/AdminPasses'));
const AdminInquiries = lazy(() => import('./pages/admin/AdminInquiries'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminAudit = lazy(() => import('./pages/admin/AdminAudit'));

export default function App() {
  return (
    <AdminAuthProvider>
      {/* Global Interactive Water Wave Ripple on any click */}
      <WaterRippleEffect />

      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="legacy" element={<LegacyPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="rivercourse" element={<RiverCoursePage />} />
            <Route path="boats" element={<BoatsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="partners" element={<PartnersPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="memories" element={<MemoriesPage />} />
            <Route path="jaldoot" element={<JaldootPage />} />
            <Route path="passes" element={<PassesPage />} />
            <Route path="quiz" element={<QuizPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Authentication & Redirection Aliases */}
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="team/admin/login" element={<Navigate to="/admin/login" replace />} />
          <Route path="team/admin" element={<Navigate to="/admin" replace />} />

          {/* Protected Admin Content Management System */}
          <Route
            path="admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="schedule" element={<AdminSchedule />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="teams" element={<AdminTeams />} />
            <Route path="partners" element={<AdminPartners />} />
            <Route path="media" element={<AdminMedia />} />
            <Route path="passes" element={<AdminPasses />} />
            <Route path="inquiries" element={<AdminInquiries />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="audit" element={<AdminAudit />} />
          </Route>
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  );
}
