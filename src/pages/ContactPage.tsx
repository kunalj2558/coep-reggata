import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    if (isSupabaseConfigured) {
      try {
        await supabase.from('inquiries').insert([{
          name,
          email,
          company: subject,
          tier: subject,
          message,
          status: 'pending',
        }]);
      } catch (err) {
        console.error('Failed to sync inquiry to Supabase:', err);
      }
    }

    setSent(true);
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          kicker="Get in Touch"
          title="Contact the 99th Regatta"
          subtitle="Reach the COEP Boat Club organizing committee for visitor passes, media accreditation, or general inquiries."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Information & Venue Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-molten-gold/25 bg-river-abyss p-8 shadow-xl space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-molten-gold/15 text-molten-gold">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-cinzel text-sm font-bold text-champagne">Venue Location</h4>
                  <p className="mt-1 text-xs text-steel leading-relaxed">
                    COEP Boat Club,
                    <br />
                    COEP Technological University Campus,
                    <br />
                    Wellesley Road, Shivajinagar, Pune, Maharashtra 411005
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-river-mist/30 pt-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-molten-gold/15 text-molten-gold">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="font-cinzel text-sm font-bold text-champagne">Official Email</h4>
                  <a
                    href="mailto:boatclub@coeptech.ac.in"
                    className="mt-1 block text-xs text-champagne hover:underline"
                  >
                    boatclub@coeptech.ac.in
                  </a>
                  <a
                    href="mailto:secretary.regatta@coeptech.ac.in"
                    className="block text-xs text-steel hover:text-champagne transition-colors"
                  >
                    secretary.regatta@coeptech.ac.in
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-river-mist/30 pt-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-molten-gold/15 text-molten-gold">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-cinzel text-sm font-bold text-champagne">Official Helpdesk</h4>
                  <p className="mt-1 text-xs text-champagne font-mono">+91 77098 68683</p>
                  <p className="text-[11px] text-steel-dim">Active daily 09:00 - 18:00 IST</p>
                </div>
              </div>
            </div>

            {/* Social Channels */}
            <div className="rounded-2xl border border-molten-gold/15 bg-river-surface/40 p-6">
              <h5 className="font-cinzel text-xs font-bold uppercase tracking-widest text-molten-gold mb-3">
                Official Social Channels
              </h5>
              <div className="flex flex-wrap gap-2 text-xs">
                <a
                  href="https://www.instagram.com/coepregatta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-river-abyss border border-molten-gold/20 px-3 py-1.5 text-steel hover:text-champagne transition-colors"
                >
                  Instagram: @coepregatta
                </a>
                <a
                  href="https://www.linkedin.com/company/coepregatta/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-river-abyss border border-molten-gold/20 px-3 py-1.5 text-steel hover:text-champagne transition-colors"
                >
                  LinkedIn: coepregatta
                </a>
                <a
                  href="https://x.com/CoepRegatta"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-river-abyss border border-molten-gold/20 px-3 py-1.5 text-steel hover:text-champagne transition-colors"
                >
                  X (Twitter): @CoepRegatta
                </a>
              </div>
            </div>
          </div>

          {/* Contact Message Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-molten-gold/25 bg-river-abyss p-8 shadow-2xl">
              <h3 className="font-cinzel text-xl font-bold text-champagne mb-2">
                Send an Official Dispatch
              </h3>
              <p className="text-xs text-steel mb-6">
                Our secretarial team will review and reply directly to your verified inbox.
              </p>

              {!sent ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. K.S. Ranade"
                        className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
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
                        placeholder="you@domain.com"
                        className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                    >
                      <option value="General Inquiry">General Festival Inquiry</option>
                      <option value="Media Accreditation">Press & Media Accreditation</option>
                      <option value="Alumni Stand Access">Alumni Stand & VIP Passes</option>
                      <option value="Sponsorship">Corporate Sponsorship Opportunity</option>
                      <option value="Boat Club Facility">Boat Club Historic Fleet Inquiries</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                    />
                  </div>

                  <Button variant="primary" size="md" type="submit" className="w-full mt-2">
                    Send Dispatch
                  </Button>
                </form>
              ) : (
                <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-6 text-center text-emerald-200">
                  <CheckCircle2 size={36} className="mx-auto text-emerald-400 mb-2" />
                  <h4 className="font-cinzel text-lg font-bold text-white">Dispatch Delivered</h4>
                  <p className="text-xs text-emerald-300 mt-1">
                    Thank you, {name}. Your dispatch regarding &ldquo;{subject}&rdquo; has been routed to the secretarial committee.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
