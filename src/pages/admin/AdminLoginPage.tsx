import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Lock, Mail, Eye, EyeOff, ArrowRight, AlertTriangle, Flame, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import Button from '@/components/ui/Button';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/admin';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleFillDemoAdmin = () => {
    setEmail('admin@coepregatta.com');
    setPassword('Regatta@1928');
  };

  const handleFillKunalAdmin = () => {
    setEmail('kunaljadhav4222@gmail.com');
    setPassword('Regatta@1928');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#06070a] px-4 py-12 text-slate-100 overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-obsidian to-black pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-molten-gold/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-mashaal-ember/5 blur-3xl pointer-events-none" />

      {/* Back to Public Site */}
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-xs font-mono text-steel-dim hover:text-champagne transition-colors z-20"
      >
        <ArrowLeft size={14} />
        <span>Return to Public Website</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-molten-gold/25 bg-[#0a0d14]/90 p-8 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl"
      >
        {/* Emblem Crest Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-molten-gold/20 via-mashaal-ember/15 to-transparent border border-molten-gold/40 shadow-inner mb-4">
            <Flame className="text-molten-gold" size={28} />
          </div>
          <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
            Official Access
          </span>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-bold text-champagne mt-1">
            Regatta CMS Portal
          </h1>
          <p className="font-playfair text-xs italic text-steel-dim mt-1.5">
            Forged in Glory &bull; A Legacy Beyond Time
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-xl border border-red-500/30 bg-red-950/30 p-3.5 text-xs text-red-300 flex items-start gap-2.5"
          >
            <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5 text-xs">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1.5 flex items-center gap-1.5">
              <Mail size={12} className="text-molten-gold" />
              <span>Administrator Email</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coepregatta.com"
              className="w-full rounded-xl border border-molten-gold/20 bg-river-surface/80 px-4 py-3 text-white placeholder-steel-dim/50 focus:border-molten-gold focus:outline-none focus:ring-1 focus:ring-molten-gold/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1.5 flex items-center gap-1.5">
              <Lock size={12} className="text-molten-gold" />
              <span>Secure Passkey</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-molten-gold/20 bg-river-surface/80 px-4 py-3 pr-10 text-white placeholder-steel-dim/50 focus:border-molten-gold focus:outline-none focus:ring-1 focus:ring-molten-gold/30 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-steel-dim hover:text-champagne transition-colors"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={submitting}
            className="w-full mt-2 justify-center font-bold tracking-wider uppercase text-xs"
          >
            {submitting ? 'Verifying Session...' : 'Authenticate & Enter CMS'}
          </Button>
        </form>

        {/* Super Admin Quickfill Pill */}
        <div className="mt-8 pt-5 border-t border-river-mist/30 text-center">
          <p className="text-[10px] font-mono text-steel-dim mb-2.5">
            Quick-Fill Authorized Administrator Access:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleFillKunalAdmin}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-champagne hover:text-white transition-colors bg-molten-gold/20 border border-molten-gold/40 px-3 py-1.5 rounded-full shadow-sm"
            >
              <span>Autofill Kunal Jadhav</span>
              <ArrowRight size={11} />
            </button>
            <button
              type="button"
              onClick={handleFillDemoAdmin}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-molten-gold hover:text-champagne transition-colors bg-molten-gold/10 border border-molten-gold/25 px-3 py-1.5 rounded-full"
            >
              <span>Autofill Super-Admin</span>
              <ArrowRight size={11} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
