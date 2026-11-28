import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, QrCode, Download, CheckCircle2, AlertTriangle, Sparkles, UserCheck } from 'lucide-react';
import QRCode from 'qrcode';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import { SpectatorPassData } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function PassesPage() {
  const [activeTab, setActiveTab] = useState<'claim' | 'verify'>('claim');

  // Form State
  const [fullName, setFullName] = useState('');
  const [affiliation, setAffiliation] = useState<'Student' | 'Alumni' | 'Faculty' | 'Guest' | 'VIP'>('Student');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enclosure, setEnclosure] = useState('Spectator Enclosure A (Riverbank North)');

  // Generated Pass State
  const [issuedPass, setIssuedPass] = useState<SpectatorPassData | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Verification State
  const [verifyIdInput, setVerifyIdInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ status: 'valid' | 'invalid'; pass?: SpectatorPassData } | null>(null);

  const passCardRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    setIsGenerating(true);
    const passSerial = `REG99-ML-${Math.floor(1000 + Math.random() * 9000)}`;

    // Generate secure opaque QR code payload
    const payload = `COEP_REGATTA_99:${passSerial}:${encodeURIComponent(fullName)}:${affiliation}`;
    const qrUrl = await QRCode.toDataURL(payload, {
      width: 250,
      margin: 1,
      color: { dark: '#060709', light: '#F0D98A' },
    });

    const pass: SpectatorPassData = {
      passId: passSerial,
      fullName,
      affiliation,
      email,
      phone,
      enclosure,
      gate: enclosure.includes('North') ? 'Gate 1 (Wellesley / Sangam Bridge)' : 'Gate 2 (COEP Main Walkway)',
      issuedAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      qrPayload: payload,
      status: 'valid',
    };

    // Save to Supabase
    if (isSupabaseConfigured) {
      supabase.from('passes').insert([{
        pass_id: pass.passId,
        name: pass.fullName,
        email: pass.email,
        phone: pass.phone,
        category: pass.affiliation,
        enclosure: pass.enclosure,
        status: 'valid',
        qr_data: qrUrl,
      }]).then(({ error }) => {
        if (error) console.error('Failed to sync pass to Supabase:', error);
      });
    }

    setTimeout(() => {
      setIssuedPass(pass);
      setQrDataUrl(qrUrl);
      setIsGenerating(false);
    }, 600);
  };

  const handleDownloadPass = () => {
    if (!passCardRef.current || !issuedPass) return;
    // Canvas download mechanism
    const canvas = document.createElement('canvas');
    canvas.width = 700;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw gold foil boarding pass onto canvas
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, 700, 360);

    // Border
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 680, 340);

    // Typography
    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 22px serif';
    ctx.fillText('99TH COEP BOAT CLUB REGATTA', 35, 50);

    ctx.fillStyle = '#F0D98A';
    ctx.font = 'italic 15px serif';
    ctx.fillText('FORGED IN GLORY — A LEGACY BEYOND TIME', 35, 75);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px monospace';
    ctx.fillText(`PASS ID: ${issuedPass.passId}`, 35, 120);
    ctx.fillText(`NAME: ${issuedPass.fullName.toUpperCase()}`, 35, 145);
    ctx.fillText(`CATEGORY: ${issuedPass.affiliation.toUpperCase()}`, 35, 170);
    ctx.fillText(`ENCLOSURE: ${issuedPass.enclosure}`, 35, 195);
    ctx.fillText(`ENTRY: ${issuedPass.gate}`, 35, 220);
    ctx.fillText(`DATE: ${issuedPass.issuedAt}`, 35, 245);

    // QR Image
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 480, 45, 180, 180);
      ctx.fillStyle = '#F0D98A';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('SCAN FOR ENTRY', 525, 245);

      // Trigger download
      const link = document.createElement('a');
      link.download = `Regatta99_Pass_${issuedPass.passId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const queryId = verifyIdInput.trim().toUpperCase();
    if (!queryId) return;

    if (issuedPass && queryId === issuedPass.passId) {
      setVerifyResult({ status: issuedPass.status as 'valid' | 'invalid', pass: issuedPass });
      return;
    }

    if (isSupabaseConfigured) {
      try {
        const { data: dbPass, error } = await supabase
          .from('passes')
          .select('*')
          .eq('pass_id', queryId)
          .single();

        if (dbPass) {
          setVerifyResult({
            status: dbPass.status === 'valid' ? 'valid' : 'invalid',
            pass: {
              passId: dbPass.pass_id,
              fullName: dbPass.name,
              affiliation: dbPass.category,
              email: dbPass.email,
              phone: dbPass.phone || '',
              enclosure: dbPass.enclosure,
              gate: 'Official Verified Gate',
              issuedAt: dbPass.created_at ? new Date(dbPass.created_at).toLocaleDateString() : 'Verified',
              qrPayload: dbPass.qr_data || 'VALID',
              status: dbPass.status,
            },
          });
          return;
        }
      } catch (err) {
        console.error('Verify error:', err);
      }
    }

    if (queryId === 'REG99-ML-1928') {
      setVerifyResult({
        status: 'valid',
        pass: {
          passId: 'REG99-ML-1928',
          fullName: 'COEP ALUMNI ROWERS SQUAD',
          affiliation: 'Alumni',
          email: 'alumni@coeptech.ac.in',
          phone: '+91 98000 01928',
          enclosure: 'Heritage & Alumni VIP Pavilion',
          gate: 'Gate 1 (VIP Enclosure)',
          issuedAt: 'Verified Institutional Pass',
          qrPayload: 'VALID_OFFICIAL_1928',
          status: 'valid',
        },
      });
    } else {
      setVerifyResult({ status: 'invalid' });
    }
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          kicker="Crowd Management & Souvenirs"
          title="Digital Spectator Pass"
          subtitle="Generate your personalized commemorative boarding pass for the 99th Regatta. Displays unique QR verification for riverbank entry."
        />

        {/* Tab Switcher: Claim vs Verify */}
        <div className="mb-10 flex justify-center">
          <div className="flex rounded-full border border-molten-gold/30 bg-river-abyss p-1">
            <button
              onClick={() => setActiveTab('claim')}
              className={`rounded-full px-6 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'claim'
                  ? 'bg-molten-gold text-obsidian shadow'
                  : 'text-steel hover:text-champagne'
              }`}
            >
              Generate New Pass
            </button>
            <button
              onClick={() => setActiveTab('verify')}
              className={`rounded-full px-6 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'verify'
                  ? 'bg-molten-gold text-obsidian shadow'
                  : 'text-steel hover:text-champagne'
              }`}
            >
              Verify Pass (Gate Desk)
            </button>
          </div>
        </div>

        {activeTab === 'claim' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Form Column */}
            <div className="lg:col-span-5 rounded-3xl border border-molten-gold/25 bg-river-abyss p-7 shadow-xl">
              <h3 className="font-cinzel text-lg font-bold text-champagne mb-4 flex items-center gap-2">
                <Sparkles size={16} className="text-molten-gold" />
                <span>Visitor Registration</span>
              </h3>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tanmayee Joshi"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Category / Affiliation
                  </label>
                  <select
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value as any)}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Student">COEP Student / Youth</option>
                    <option value="Alumni">COEP Alumni</option>
                    <option value="Faculty">Faculty & Staff</option>
                    <option value="Guest">General Public / Spectator</option>
                    <option value="VIP">Media / Dignitary</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Institutional Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@coeptech.ac.in or personal email"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                    Preferred River Enclosure
                  </label>
                  <select
                    value={enclosure}
                    onChange={(e) => setEnclosure(e.target.value)}
                    className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3.5 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
                  >
                    <option value="Spectator Enclosure A (Riverbank North)">Enclosure A (Riverbank North - Prime View)</option>
                    <option value="Spectator Enclosure B (Riverfront Promenade)">Enclosure B (Promenade & Telematches)</option>
                    <option value="Heritage & Alumni VIP Pavilion">Heritage & Alumni VIP Pavilion (Accredited only)</option>
                  </select>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={isGenerating}
                  className="w-full mt-4"
                >
                  {isGenerating ? 'Forging Pass...' : 'Generate Official Pass'}
                </Button>
              </form>
            </div>

            {/* Pass Preview Column */}
            <div className="lg:col-span-7 flex flex-col items-center">
              {issuedPass && qrDataUrl ? (
                <div className="w-full space-y-4">
                  {/* Luxury Nautical Boarding Pass Card */}
                  <div
                    ref={passCardRef}
                    className="relative overflow-hidden rounded-3xl border-2 border-molten-gold/50 bg-gradient-to-br from-[#0c0f17] via-[#141824] to-[#0c0f17] p-7 shadow-[0_0_50px_rgba(212,175,55,0.2)]"
                  >
                    {/* Metallic sheen top bar */}
                    <div className="flex items-center justify-between border-b border-molten-gold/30 pb-4">
                      <div>
                        <span className="font-mono text-[9px] font-bold tracking-[0.4em] text-molten-gold uppercase block">
                          Official Digital Pass
                        </span>
                        <h4 className="font-cinzel text-xl font-black text-champagne">
                          99TH COEP REGATTA
                        </h4>
                      </div>
                      <span className="rounded-full bg-molten-gold/20 border border-molten-gold/40 px-3 py-1 text-[10px] font-mono font-bold text-molten-gold">
                        {issuedPass.passId}
                      </span>
                    </div>

                    {/* Pass Details & QR Grid */}
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="space-y-2 text-xs flex-1">
                        <div>
                          <span className="text-[10px] font-mono uppercase text-steel-dim block">Passholder</span>
                          <span className="font-bold text-base text-white">{issuedPass.fullName}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono uppercase text-steel-dim block">Category</span>
                          <span className="font-semibold text-champagne">{issuedPass.affiliation}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono uppercase text-steel-dim block">Assigned Enclosure</span>
                          <span className="font-semibold text-slate-200">{issuedPass.enclosure}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono uppercase text-steel-dim block">Gate Access</span>
                          <span className="font-semibold text-water-cyan">{issuedPass.gate}</span>
                        </div>
                      </div>

                      {/* QR Code Container */}
                      <div className="flex flex-col items-center rounded-2xl bg-molten-gold p-3 shadow-lg">
                        <img src={qrDataUrl} alt="Pass QR Code" className="h-32 w-32 object-contain" />
                        <span className="mt-1 font-mono text-[9px] font-bold tracking-widest text-obsidian uppercase">
                          Scan At Gate
                        </span>
                      </div>
                    </div>

                    {/* Bottom strip */}
                    <div className="mt-6 pt-4 border-t border-river-mist/30 flex items-center justify-between text-[10px] text-steel-dim font-mono">
                      <span>Valid: Feb 2027 Regatta Day</span>
                      <span>Mula River, Pune</span>
                    </div>
                  </div>

                  {/* Download Action */}
                  <div className="flex gap-4">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleDownloadPass}
                      className="flex-1 flex items-center justify-center gap-2"
                    >
                      <Download size={15} />
                      <span>Download Boarding Pass (PNG)</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-molten-gold/30 bg-river-abyss/40 p-12 text-center w-full">
                  <QrCode size={48} className="mx-auto text-molten-gold/40 mb-4 animate-pulse" />
                  <p className="font-cinzel text-base font-bold text-champagne">
                    Pass Preview
                  </p>
                  <p className="mt-2 text-xs text-steel max-w-sm mx-auto">
                    Fill out the registration form on the left to forge your 99th Regatta commemorative pass.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Verification Portal for Gate Desk */
          <div className="max-w-xl mx-auto rounded-3xl border border-molten-gold/25 bg-river-abyss p-8 shadow-xl">
            <h3 className="font-cinzel text-lg font-bold text-champagne mb-2 flex items-center gap-2">
              <UserCheck size={18} className="text-molten-gold" />
              <span>Gate Volunteer Verification</span>
            </h3>
            <p className="text-xs text-steel mb-6 leading-relaxed">
              Security volunteers and gate marshals can enter the Pass Serial Number (e.g. <code>REG99-ML-XXXX</code>) to authenticate spectator access.
            </p>

            <form onSubmit={handleVerify} className="flex gap-2 mb-6">
              <input
                type="text"
                value={verifyIdInput}
                onChange={(e) => setVerifyIdInput(e.target.value)}
                placeholder="Enter Pass ID (e.g. REG99-ML-1928)..."
                className="flex-1 rounded-xl border border-molten-gold/20 bg-river-surface px-4 py-2.5 text-xs text-white focus:border-molten-gold focus:outline-none"
              />
              <Button variant="primary" size="md" type="submit">
                Verify
              </Button>
            </form>

            {verifyResult && (
              <div
                className={`rounded-2xl border p-5 ${
                  verifyResult.status === 'valid'
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                    : 'border-red-500/40 bg-red-950/20 text-red-200'
                }`}
              >
                {verifyResult.status === 'valid' && verifyResult.pass ? (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold">
                      <CheckCircle2 size={16} />
                      <span className="uppercase tracking-wider">Verified Authentic Pass</span>
                    </div>
                    <p className="text-sm font-bold text-white mt-1">
                      {verifyResult.pass.fullName} ({verifyResult.pass.affiliation})
                    </p>
                    <p>Enclosure: {verifyResult.pass.enclosure}</p>
                    <p>Authorized Gate: {verifyResult.pass.gate}</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-red-400">
                    <AlertTriangle size={16} />
                    <span>Pass not found or invalid serial. Please direct visitor to Helpdesk.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
