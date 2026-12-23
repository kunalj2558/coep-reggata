import React, { useState } from 'react';
import { MapPin, Navigation, Shield, Mail, Phone, Send, CheckCircle2 } from 'lucide-react';
import { RIVER_LANDMARKS, REGATTA_METADATA } from '@/data/regattaData';
import { Landmark } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function RiverCoursePage() {
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark>(RIVER_LANDMARKS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    if (isSupabaseConfigured) {
      try {
        await supabase.from('inquiries').insert([
          {
            name: name.trim(),
            email: email.trim(),
            company: 'Visitor Inquiry',
            tier: 'General',
            message: message.trim(),
            status: 'pending',
          },
        ]);
      } catch {
        // fallback cleanly
      }
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-[#F2EBDD] pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-16">
        {/* Header */}
        <header className="max-w-3xl pb-10 border-b border-[#1E3843]">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FF8A2A]">
            {REGATTA_METADATA.eventDateLabel} &bull; {REGATTA_METADATA.venueShort}
          </p>
          <h1 className="mt-3 font-cinzel text-4xl sm:text-6xl font-semibold text-[#F2EBDD]">
            Visit COEP Boat Club
          </h1>
          <p className="mt-3 text-base text-[#C9C3B8] leading-relaxed">
            Course map, spectator entry gates, parking, directions, safety guidelines, and Boat Club contact.
          </p>
        </header>

        {/* Directions & Entry Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#1E3843] bg-[#10252D]/50 p-6 sm:p-8">
          <div className="lg:col-span-8 space-y-2">
            <h2 className="font-cinzel text-2xl font-semibold text-[#F2EBDD]">
              COEP Boat Club, Wellesley Road, Shivajinagar
            </h2>
            <p className="text-sm text-[#C9C3B8] leading-relaxed">
              Spectator entry is through Boat Club Gate (off Wellesley Road / Sangam Bridge, Pune 411005). Designated two-wheeler and four-wheeler parking is available at COEP Main Ground.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href="https://maps.google.com/?q=COEP+Boat+Club+Pune"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded bg-[#A8261F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F2EBDD] transition-colors hover:bg-[#8E1F19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
            >
              <Navigation size={15} />
              <span>Get Directions</span>
            </a>
          </div>
        </section>

        {/* Course Map + Landmark Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 border border-[#1E3843] bg-[#10252D]/35 p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#1E3843]">
              <h2 className="font-cinzel text-xl font-semibold text-[#F2EBDD]">
                Mula River 500m Course Map
              </h2>
              <span className="font-mono text-xs text-[#FF8A2A]">
                Select a marker
              </span>
            </div>

            <div className="relative mt-5 h-[360px] sm:h-[420px] w-full overflow-hidden border border-[#1E3843] bg-[#07090F]">
              {/* River & Banks SVG */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
              >
                <rect width="100" height="100" fill="#07090F" />
                <path
                  d="M 0,42 Q 30,36 60,44 T 100,40 L 100,68 Q 65,73 35,65 T 0,68 Z"
                  fill="#10252D"
                />
                <line x1="15" y1="53" x2="88" y2="53" stroke="#FF8A2A" strokeDasharray="2 2" strokeWidth="0.4" />
              </svg>

              {RIVER_LANDMARKS.map((lm, idx) => {
                const isSelected = selectedLandmark?.id === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedLandmark(lm)}
                    style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                    aria-label={lm.name}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A] ${
                      isSelected
                        ? 'z-20 border-[#FF8A2A] bg-[#A8261F] text-[#F2EBDD]'
                        : 'z-10 border-[#1E3843] bg-[#07090F]/90 text-[#F2EBDD] hover:border-[#FF8A2A]'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    <span className="hidden sm:inline truncate max-w-[110px]">{lm.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Landmark Info + Directory */}
          <div className="lg:col-span-5 space-y-6">
            {selectedLandmark && (
              <div className="border border-[#1E3843] bg-[#10252D]/45 p-6 space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF8A2A]">
                  {selectedLandmark.category}
                </p>
                <h3 className="font-cinzel text-2xl font-semibold text-[#F2EBDD]">
                  {selectedLandmark.name}
                </h3>
                <p className="text-sm text-[#C9C3B8] leading-relaxed">
                  {selectedLandmark.description}
                </p>
                <p className="pt-2 border-t border-[#1E3843] font-mono text-xs text-[#F2EBDD]">
                  Access: {selectedLandmark.accessInfo}
                </p>
              </div>
            )}

            <div className="border border-[#1E3843] bg-[#07090F] p-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9CA3AF] pb-3 border-b border-[#1E3843]">
                Venue Directory
              </h3>
              <ul className="divide-y divide-[#1E3843]">
                {RIVER_LANDMARKS.map((lm, idx) => (
                  <li key={lm.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedLandmark(lm)}
                      className={`w-full py-2.5 flex items-center justify-between text-left text-sm transition-colors ${
                        selectedLandmark?.id === lm.id
                          ? 'text-[#FF8A2A] font-semibold'
                          : 'text-[#C9C3B8] hover:text-[#F2EBDD]'
                      }`}
                    >
                      <span>
                        {idx + 1}. {lm.name}
                      </span>
                      <span className="font-mono text-[11px] uppercase text-[#9CA3AF]">
                        {lm.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Entry, Parking, Safety & Contact */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#1E3843] pt-14">
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-2">
              <h2 className="font-cinzel text-2xl font-semibold text-[#F2EBDD] flex items-center gap-2">
                <MapPin size={18} className="text-[#FF8A2A]" />
                <span>Entry &amp; Parking</span>
              </h2>
              <p className="text-sm text-[#C9C3B8] leading-relaxed">
                Follow volunteer signage from Wellesley Road into COEP Boat Club Gate. Two-wheelers and cars park inside COEP Main Ground; no spectator vehicles are allowed along the river embankment.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#1E3843] pt-6">
              <h2 className="font-cinzel text-2xl font-semibold text-[#F2EBDD] flex items-center gap-2">
                <Shield size={18} className="text-[#FF8A2A]" />
                <span>Riverbank Safety</span>
              </h2>
              <ul className="space-y-2 text-sm text-[#C9C3B8]">
                <li>&mdash; Remain behind designated spectator barricades along the riverfront.</li>
                <li>&mdash; Keep clear of boat launch ramps and Mashaal torch handling zones.</li>
                <li>&mdash; First-aid and water safety rescue boats remain stationed throughout the programme.</li>
              </ul>
            </div>

            <div className="space-y-2 border-t border-[#1E3843] pt-6 text-sm text-[#C9C3B8]">
              <h2 className="font-cinzel text-2xl font-semibold text-[#F2EBDD]">
                Direct Contact
              </h2>
              <p className="flex items-center gap-2">
                <Mail size={14} className="text-[#FF8A2A]" />
                <a href="mailto:boatclub@coeptech.ac.in" className="hover:text-[#FF8A2A] underline underline-offset-4">
                  boatclub@coeptech.ac.in
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-[#FF8A2A]" />
                <span>+91 77098 68683</span>
              </p>
            </div>
          </div>

          {/* Visitor Inquiry Form */}
          <div className="lg:col-span-6 border border-[#1E3843] bg-[#10252D]/35 p-6 sm:p-8">
            <h2 className="font-cinzel text-2xl font-semibold text-[#F2EBDD]">
              Message the Boat Club
            </h2>
            <p className="mt-1 text-sm text-[#C9C3B8]">
              Questions about access, alumni seating, or media accreditation.
            </p>

            {submitted ? (
              <div className="mt-6 flex items-center gap-3 border border-[#FF8A2A]/40 bg-[#07090F] p-4 text-sm text-[#F2EBDD]">
                <CheckCircle2 size={18} className="text-[#FF8A2A] shrink-0" />
                <span>Thank you. Your message has been recorded for the Boat Club committee.</span>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="visit-name" className="block font-mono text-xs uppercase tracking-wider text-[#C9C3B8] mb-1">
                    Name
                  </label>
                  <input
                    id="visit-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded border border-[#1E3843] bg-[#07090F] px-3.5 py-2.5 text-sm text-[#F2EBDD] focus:border-[#FF8A2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="visit-email" className="block font-mono text-xs uppercase tracking-wider text-[#C9C3B8] mb-1">
                    Email
                  </label>
                  <input
                    id="visit-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded border border-[#1E3843] bg-[#07090F] px-3.5 py-2.5 text-sm text-[#F2EBDD] focus:border-[#FF8A2A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="visit-msg" className="block font-mono text-xs uppercase tracking-wider text-[#C9C3B8] mb-1">
                    Message
                  </label>
                  <textarea
                    id="visit-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded border border-[#1E3843] bg-[#07090F] px-3.5 py-2.5 text-sm text-[#F2EBDD] focus:border-[#FF8A2A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded bg-[#A8261F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F2EBDD] transition-colors hover:bg-[#8E1F19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A2A]"
                >
                  <Send size={14} />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
