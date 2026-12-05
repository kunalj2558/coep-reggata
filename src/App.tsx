import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import LoadingScreen from './components/ui/LoadingScreen';
import WaterRippleEffect from './components/ui/WaterRippleEffect';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { SiteConfigProvider, useSiteConfig } from './context/SiteConfigContext';
import { NavigationTransitionProvider } from './context/NavigationTransitionContext';
import AdminProtectedRoute from './components/admin/AdminProtectedRoute';

// Production helper: catches outdated deployment chunks and reloads cleanly
function safeLazy<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (err: any) {
      const hasReloaded = sessionStorage.getItem('chunk_retry_' + window.location.pathname);
      if (!hasReloaded) {
        sessionStorage.setItem('chunk_retry_' + window.location.pathname, 'true');
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      sessionStorage.removeItem('chunk_retry_' + window.location.pathname);
      throw err;
    }
  });
}

// Lazy-loaded public pages
const HomePage = safeLazy(() => import('./pages/HomePage'));
const LegacyPage = safeLazy(() => import('./pages/LegacyPage'));
const EventsPage = safeLazy(() => import('./pages/EventsPage'));
const SchedulePage = safeLazy(() => import('./pages/SchedulePage'));
const RiverCoursePage = safeLazy(() => import('./pages/RiverCoursePage'));
const BoatsPage = safeLazy(() => import('./pages/BoatsPage'));
const TeamPage = safeLazy(() => import('./pages/TeamPage'));
const PartnersPage = safeLazy(() => import('./pages/PartnersPage'));
const GalleryPage = safeLazy(() => import('./pages/GalleryPage'));
const MemoriesPage = safeLazy(() => import('./pages/MemoriesPage'));
const JaldootPage = safeLazy(() => import('./pages/JaldootPage'));
const PassesPage = safeLazy(() => import('./pages/PassesPage'));
const QuizPage = safeLazy(() => import('./pages/QuizPage'));
const ContactPage = safeLazy(() => import('./pages/ContactPage'));
const NotFoundPage = safeLazy(() => import('./pages/NotFoundPage'));

// Lazy-loaded admin CMS pages
const AdminLoginPage = safeLazy(() => import('./pages/admin/AdminLoginPage'));
const AdminLayout = safeLazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = safeLazy(() => import('./pages/admin/AdminDashboard'));
const AdminEvents = safeLazy(() => import('./pages/admin/AdminEvents'));
const AdminSchedule = safeLazy(() => import('./pages/admin/AdminSchedule'));
const AdminGallery = safeLazy(() => import('./pages/admin/AdminGallery'));
const AdminTeams = safeLazy(() => import('./pages/admin/AdminTeams'));
const AdminPartners = safeLazy(() => import('./pages/admin/AdminPartners'));
const AdminMedia = safeLazy(() => import('./pages/admin/AdminMedia'));
const AdminPasses = safeLazy(() => import('./pages/admin/AdminPasses'));
const AdminInquiries = safeLazy(() => import('./pages/admin/AdminInquiries'));
const AdminSettings = safeLazy(() => import('./pages/admin/AdminSettings'));
const AdminAudit = safeLazy(() => import('./pages/admin/AdminAudit'));

function PublicTabGuard({ path, element }: { path: string; element: React.ReactElement }) {
  const { isTabVisible } = useSiteConfig();
  if (!isTabVisible(path)) {
    return <Navigate to="/" replace />;
  }
  return element;
}

export default function App() {
  return (
    <AdminAuthProvider>
      <SiteConfigProvider>
        <NavigationTransitionProvider>
          {/* Global Interactive Water Wave Ripple on any click */}
          <WaterRippleEffect />

          <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
            <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="legacy" element={<PublicTabGuard path="/legacy" element={<LegacyPage />} />} />
              <Route path="events" element={<PublicTabGuard path="/events" element={<EventsPage />} />} />
              <Route path="schedule" element={<PublicTabGuard path="/schedule" element={<SchedulePage />} />} />
              <Route path="rivercourse" element={<PublicTabGuard path="/rivercourse" element={<RiverCoursePage />} />} />
              <Route path="boats" element={<PublicTabGuard path="/boats" element={<BoatsPage />} />} />
              <Route path="team" element={<PublicTabGuard path="/team" element={<TeamPage />} />} />
              <Route path="partners" element={<PublicTabGuard path="/partners" element={<PartnersPage />} />} />
              <Route path="gallery" element={<PublicTabGuard path="/gallery" element={<GalleryPage />} />} />
              <Route path="memories" element={<PublicTabGuard path="/memories" element={<MemoriesPage />} />} />
              <Route path="jaldoot" element={<PublicTabGuard path="/jaldoot" element={<JaldootPage />} />} />
              <Route path="passes" element={<PublicTabGuard path="/passes" element={<PassesPage />} />} />
              <Route path="quiz" element={<PublicTabGuard path="/quiz" element={<QuizPage />} />} />
              <Route path="contact" element={<PublicTabGuard path="/contact" element={<ContactPage />} />} />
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
        </NavigationTransitionProvider>
      </SiteConfigProvider>
    </AdminAuthProvider>
  );
}
