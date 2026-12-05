import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import RowanAssistant from '../components/rowan/RowanAssistant';
import ScrollProgressBar from '../components/ui/ScrollProgressBar';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-obsidian text-white relative">
      {/* Subtle archival paper grain texture */}
      <div aria-hidden="true" className="paper-grain-overlay fixed inset-0 z-[55]" />
      {/* Top River-Gold scroll progress thread */}
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* Rowan AI Assistant & Audio Ambience */}
      <RowanAssistant />
    </div>
  );
}
