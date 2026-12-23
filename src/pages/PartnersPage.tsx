import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, CheckCircle2, Send, Building2, ShieldCheck, Mail, Phone, FileText } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { SPONSORS_DATA } from '@/data/regattaData';
import { Sponsor } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function PartnersPage() {
  const [inquiryName, setInquiryName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tierInterest, setTierInterest] = useState('Chief Partner');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [partners, setPartners] = useState<Sponsor[]>(SPONSORS_DATA);

  useEffect(() => {
    async function loadDynamicPartners() {
      if (!isSupabaseConfigured) return;
      try {
        const { data } = await supabase
          .from('partners')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          const mapped: Sponsor[] = data.map((d: any) => ({
            id: d.id,
            name: d.name,
            tier: d.tier,
            logoText: d.logo_text || d.name,
            logo: d.logo,
            description: d.description || '',
            website: d.website,
          }));
          setPartners(mapped);
        }
      } catch (err) {
        console.error('Failed to load dynamic partners:', err);
      }
    }
    loadDynamicPartners();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !email) return;

    if (isSupabaseConfigured) {
      try {
        await supabase.from('inquiries').insert([{
          name: inquiryName,
          company: company || 'Corporate Partner',
          email,
          phone,
          tier: tierInterest,
          message: message || `Corporate inquiry from ${company} for tier ${tierInterest}`,
          status: 'pending',
        }]);
      } catch (err) {
        console.error('Failed to sync partnership inquiry:', err);
      }
    }

    setSubmitted(true);
  };

  const handleDownloadDeck = () => {
    const content = `99TH COEP BOAT CLUB REGATTA (EST. 1928)\nTHEME: FORGED IN LEGACY\n\nOfficial Corporate Partnership Deck 2027\n\nAudience: 12,000+ On-ground Spectators, 150,000+ Digital Impressions\nVenue: Mula River, Pune\n\nContact: boatclub@coeptech.ac.in | +91 77098 68683`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'COEP_99th_Regatta_Partnership_Deck.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Extract unique tiers preserving priority order
  const distinctTiers = Array.from(new Set(partners.map((p) => p.tier)));

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          kicker="Collaborators &amp; Support"
          title="Partnership &amp; Sponsorship"
          subtitle="Partner with the 99th COEP Boat Club Regatta on the Mula River, Pune."
        />

        {/* Partnership Deck Download Banner */}
        <div className="mb-16 rounded-2xl border-2 border-molten-gold/30 bg-gradient-to-r from-river-abyss via-river-surface/50 to-river-abyss p-8 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-cinzel text-xl font-bold text-champagne">
              Official 99th Regatta Partnership Deck
            </h3>
            <p className="text-xs text-steel">
              Comprehensive tier deliverables, branding assets, riverbank signage spots, and VIP access rights.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={handleDownloadDeck}
            className="flex items-center gap-2 whitespace-nowrap"
          >
            <Download size={15} />
            <span>Download Partnership Deck</span>
          </Button>
        </div>

        {/* Sponsors Tier Grid */}
        <div className="mb-20 space-y-12">
          {distinctTiers.map((tier) => {
            const sponsorsInTier = partners.filter((s) => s.tier === tier);
            if (sponsorsInTier.length === 0) return null;
            return (
              <div key={tier} className="text-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-molten-gold block mb-6">
                  {tier}
                </span>
                <div className="flex flex-wrap justify-center gap-6">
                  {sponsorsInTier.map((sp) => (
                    <motion.div
                      key={sp.id}
                      whileHover={{ scale: 1.03 }}
                      className="flex flex-col items-center justify-center rounded-2xl border border-molten-gold/20 bg-river-abyss p-6 shadow-md min-w-[240px] max-w-xs transition-all hover:border-molten-gold/40"
                    >
                      <div className="flex h-20 w-44 items-center justify-center rounded-xl bg-white/95 p-3 text-[#0B0E14] font-bold font-cinzel text-center text-sm shadow-inner overflow-hidden">
                        {(sp as any).logo ? (
                          <img
                            src={(sp as any).logo}
                            alt={sp.name}
                            className="max-h-full max-w-full object-contain"
                            onError={(e) => {
                              const parent = e.currentTarget.parentElement;
                              e.currentTarget.style.display = 'none';
                              if (parent) {
                                const fallback = parent.querySelector('[data-logo-fallback]') as HTMLElement | null;
                                if (fallback) fallback.style.display = 'inline';
                              }
                            }}
                          />
                        ) : null}
                        <span
                          data-logo-fallback="true"
                          style={{ display: (sp as any).logo ? 'none' : 'inline' }}
                        >
                          {sp.logoText}
                        </span>
                      </div>
                      <h4 className="mt-4 font-cinzel text-sm font-bold text-champagne">{sp.name}</h4>
                      <p className="mt-1 text-[11px] text-steel font-light text-center leading-relaxed">{sp.description}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Corporate Partnership Inquiry Form */}
        <div className="max-w-2xl mx-auto rounded-2xl border border-molten-gold/30 bg-river-abyss p-8 sm:p-10 shadow-2xl">
          <h3 className="font-cinzel text-2xl font-bold text-champagne text-center mb-2">
            Corporate Partnership Inquiry
          </h3>
          <p className="text-xs text-steel text-center mb-8">
            Connect directly with the 99th Regatta Sponsorship & Outreach Committee.
          </p>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="e.g. Vikramaditya Shinde"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Company / Organisation *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Acme Industries Ltd."
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Official Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vikram@acme.com"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Phone / Contact
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Partnership Tier Interest
                </label>
                <select
                  value={tierInterest}
                  onChange={(e) => setTierInterest(e.target.value)}
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                >
                  <option value="Title Partner">Title Partner (Primary Branding)</option>
                  <option value="Chief Partner">Chief Partner (Event Association)</option>
                  <option value="Associate Partner">Associate Partner (Riverfront Signage)</option>
                  <option value="Excellence Partner">Excellence Partner (Awards & Trophies)</option>
                  <option value="Media Partner">Media & Broadcast Partner</option>
                  <option value="Custom Partnership">Custom Partnership Inquiries</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Message / Deliverable Requests
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your brand collaboration objectives..."
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>

              <Button variant="primary" size="md" type="submit" className="w-full mt-2">
                Submit Partnership Inquiry
              </Button>
            </form>
          ) : (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-6 text-center text-emerald-200">
              <CheckCircle2 size={36} className="mx-auto text-emerald-400 mb-2" />
              <h4 className="font-cinzel text-lg font-bold text-white">Inquiry Received</h4>
              <p className="text-xs text-emerald-300 mt-1">
                Thank you, {inquiryName}. Our Corporate Partnerships Head will review your inquiry for {company} and dispatch the deck to {email}.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
