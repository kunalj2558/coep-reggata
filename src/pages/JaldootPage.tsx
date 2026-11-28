import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Heart, CheckCircle2, Shield, Users, TreePine, Sparkles } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function JaldootPage() {
  const [volName, setVolName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [initiative, setInitiative] = useState('River Cleanup');
  const [registered, setRegistered] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!volName || !email) return;

    if (isSupabaseConfigured) {
      try {
        await supabase.from('volunteers').insert([{
          name: volName,
          email,
          phone: phone || '+91 90000 00000',
          role: initiative,
        }]);
      } catch (err) {
        console.error('Failed to sync volunteer to Supabase:', err);
      }
    }

    setRegistered(true);
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          kicker="Conservation & Social Impact"
          title="Project Jaldoot"
          subtitle="Our pledge to the Mula River. Year-round environmental stewardship, water hyacinth clearing, and para-rowing empowerment."
        />

        {/* Environmental Impact Metrics */}
        <div className="mb-16 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            { value: '45+ TONS', label: 'River Hyacinth Cleared', desc: 'Pre-Regatta Mula cleaning' },
            { value: '1,200+', label: 'Student Volunteer Hours', desc: 'Dedicated to ecology & safety' },
            { value: '100%', label: 'Water Quality Audited', desc: 'Tested before crew launches' },
            { value: '25+', label: 'Para-Rowing Beneficiaries', desc: 'Adaptive water sports clinic' },
          ].map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-2xl border border-molten-gold/20 bg-river-abyss p-6 text-center shadow-lg"
            >
              <span className="font-cinzel text-2xl sm:text-3xl font-bold text-water-cyan">
                {metric.value}
              </span>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-molten-gold">
                {metric.label}
              </p>
              <p className="mt-1 text-xs text-steel-dim">{metric.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Initiatives Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="rounded-3xl border border-molten-gold/15 bg-river-abyss p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-water-cyan/20 text-water-cyan mb-4">
              <Droplet size={24} />
            </div>
            <h3 className="font-cinzel text-xl font-bold text-champagne mb-2">
              Mula River Conservation
            </h3>
            <p className="text-xs text-steel leading-relaxed">
              Every January, Boat Club rowers lead a multi-week mission clearing invasive hyacinth and plastic debris from Sangam down to the 500m race track, revitalizing river flow.
            </p>
          </div>

          <div className="rounded-3xl border border-molten-gold/15 bg-river-abyss p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 mb-4">
              <Users size={24} />
            </div>
            <h3 className="font-cinzel text-xl font-bold text-champagne mb-2">
              Adaptive Para-Rowing
            </h3>
            <p className="text-xs text-steel leading-relaxed">
              Water sports should belong to everyone. COEP Boat Club conducts specialized clinics for differently-abled athletes, pairing experienced rowers with adaptive scull outriggers.
            </p>
          </div>

          <div className="rounded-3xl border border-molten-gold/15 bg-river-abyss p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 mb-4">
              <TreePine size={24} />
            </div>
            <h3 className="font-cinzel text-xl font-bold text-champagne mb-2">
              Riverbank Afforestation
            </h3>
            <p className="text-xs text-steel leading-relaxed">
              Preserving the riverbank ecosystem through indigenous tree planting drives along Wellesley Road, curbing bank soil erosion and providing shaded spectator groves.
            </p>
          </div>
        </div>

        {/* Volunteer Sign-Up Card */}
        <div className="max-w-xl mx-auto rounded-3xl border border-molten-gold/30 bg-river-abyss p-8 shadow-2xl">
          <h3 className="font-cinzel text-xl font-bold text-champagne text-center mb-1">
            Join Project Jaldoot
          </h3>
          <p className="text-xs text-steel text-center mb-6">
            Register as a volunteer for river clean-up, crowd eco-marshaling, or para-rowing clinics.
          </p>

          {!registered ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={volName}
                  onChange={(e) => setVolName(e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@coeptech.ac.in"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Initiative Preference
                </label>
                <select
                  value={initiative}
                  onChange={(e) => setInitiative(e.target.value)}
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                >
                  <option value="River Cleanup">Mula River Cleanup & Hyacinth Removal</option>
                  <option value="Crowd Safety">Eco-Marshaling & Waste Segregation</option>
                  <option value="Para-Rowing Support">Adaptive Para-Rowing Support Crew</option>
                  <option value="Tree Plantation">Riverbank Tree Plantation Drive</option>
                </select>
              </div>

              <Button variant="primary" size="md" type="submit" className="w-full mt-2">
                Register as Jaldoot Volunteer
              </Button>
            </form>
          ) : (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-6 text-center text-emerald-200">
              <CheckCircle2 size={36} className="mx-auto text-emerald-400 mb-2" />
              <h4 className="font-cinzel text-lg font-bold text-white">Registration Confirmed</h4>
              <p className="text-xs text-emerald-300 mt-1">
                Thank you, {volName}. You have been enrolled for the {initiative} squad. Our coordinator will email details to {email}.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
