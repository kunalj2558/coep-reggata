import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Compass, RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { SIGNATURE_EVENTS, SCHEDULE_DATA, RIVER_LANDMARKS, BOAT_FLEET, REGATTA_METADATA } from '@/data/regattaData';
import { ambienceEngine } from '@/lib/ambienceAudio';
import { useTheme } from '@/context/ThemeContext';
import { useSiteConfig } from '@/context/SiteConfigContext';

interface Message {
  id: string;
  sender: 'rowan' | 'user';
  text: string;
  timestamp: string;
  links?: { label: string; url: string }[];
}

const PREDEFINED_PROMPTS = [
  'What is the Mashaal Dance?',
  'Show me the Event Schedule',
  'How do I get a Spectator Pass?',
  'Where is the Boat Club Boathouse?',
  'Tell me about the Boats fleet',
];

export default function RowanAssistant() {
  const { theme } = useTheme();
  const { isTabVisible } = useSiteConfig();
  const isLight = theme === 'light';
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'rowan',
      text: `Ahoy! I'm ROWAN, the official digital Coxswain for the 99th COEP Regatta — "Forged in Legacy". Ask me anything about our events, race timings, venue enclosures, or boat fleets!`,
      timestamp: 'Just now',
      links: [
        { label: 'View Events', url: '/events' },
        { label: 'Claim Pass', url: '/passes' },
      ],
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // River & Fire Ambience Sound Engine
  const [soundEnabled, setSoundEnabled] = useState(false);

  const toggleSound = async () => {
    if (!soundEnabled) {
      const started = await ambienceEngine.start();
      setSoundEnabled(started);
    } else {
      ambienceEngine.stop();
      setSoundEnabled(false);
    }
  };

  // Cleanup audio on component unmount
  useEffect(() => {
    return () => {
      ambienceEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // Process grounded reply from approved data
    setTimeout(() => {
      const reply = generateRowanReply(query);
      setMessages((prev) => [...prev, reply]);
    }, 450);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'rowan',
        text: `Logbook cleared! What would you like to explore regarding the 99th Regatta?`,
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <>
      {/* Sound Toggle floating pill (Responsive on Mobile & Desktop) */}
      <div className={`fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex items-center gap-1.5 sm:gap-2 rounded-full border px-3 py-1.5 sm:px-4 sm:py-2 backdrop-blur-md transition-all ${
        isLight
          ? 'bg-white/90 border-molten-gold/40 text-slate-800 shadow-md'
          : 'bg-river-abyss/90 border-molten-gold/30 text-champagne shadow-lg'
      }`}>
        <button
          onClick={toggleSound}
          className="flex items-center gap-2 text-[10px] sm:text-xs font-semibold uppercase tracking-wider"
          title="Toggle Mula River Soundscape"
        >
          {soundEnabled ? (
            <>
              {/* Animated Jumping Equalizer Waveform */}
              <div className="flex items-end gap-[2px] h-3 px-0.5">
                <span className="w-0.5 h-2.5 bg-molten-gold rounded-full animate-pulse" />
                <span className="w-0.5 h-1.5 bg-champagne rounded-full animate-bounce" />
                <span className="w-0.5 h-3 bg-molten-gold rounded-full animate-pulse" />
                <span className="w-0.5 h-2 bg-champagne rounded-full animate-bounce" />
              </div>
              <span className="text-molten-gold font-bold">Sound: ON</span>
            </>
          ) : (
            <>
              <VolumeX size={14} className={isLight ? 'text-slate-500' : 'text-steel-dim'} />
              <span className={isLight ? 'text-slate-600 font-medium' : 'text-steel'}>Sound: OFF</span>
            </>
          )}
        </button>
      </div>

      {/* Floating Trigger Button (Touch-optimized) */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-molten-gold bg-gradient-to-br from-molten-gold via-champagne to-amber-600 text-obsidian shadow-[0_0_25px_rgba(212,175,55,0.35)]"
          aria-label="Open Rowan AI Assistant"
        >
          {isOpen ? <X size={22} className="sm:size-6" /> : <Compass size={24} className="sm:size-7 transition-transform group-hover:rotate-45" />}
          {!isOpen && (
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-mashaal-ember opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 sm:h-4 sm:w-4 bg-mashaal-ember"></span>
            </span>
          )}
        </motion.button>
      </div>

      {/* Chat Drawer / Window (Viewport-safe for phones) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-18 right-3 sm:bottom-24 sm:right-6 z-50 flex h-[78vh] sm:h-[580px] max-h-[640px] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-molten-gold/30 bg-river-abyss/98 shadow-[0_10px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-molten-gold/20 bg-river-surface/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-molten-gold/20 text-molten-gold">
                  <Compass size={20} />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-river-abyss" />
                </div>
                <div>
                  <h3 className="font-cinzel text-sm font-bold text-champagne flex items-center gap-1.5">
                    ROWAN <Sparkles size={12} className="text-molten-gold" />
                  </h3>
                  <p className="text-[10px] uppercase tracking-wider text-steel-dim">99th Regatta Coxswain Guide</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-steel">
                <button
                  onClick={handleClear}
                  className="rounded p-1 hover:bg-river-mist hover:text-champagne transition-colors"
                  title="Clear history"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded p-1 hover:bg-river-mist hover:text-champagne transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-molten-gold text-obsidian font-semibold rounded-tr-none'
                        : 'border border-molten-gold/15 bg-river-surface/70 text-slate-200 rounded-tl-none shadow-sm'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.links && msg.links.filter((l) => isTabVisible(l.url)).length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-molten-gold/15 pt-2">
                        {msg.links
                          .filter((l) => isTabVisible(l.url))
                          .map((link) => (
                            <a
                              key={link.label}
                              href={link.url}
                              className="inline-block rounded-md bg-molten-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-champagne hover:bg-molten-gold hover:text-obsidian transition-colors"
                            >
                              {link.label} →
                            </a>
                          ))}
                      </div>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[9px] text-steel-dim">{msg.timestamp}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Prompt Suggestions */}
            <div className="border-t border-river-mist/30 bg-river-surface/30 px-3 py-2 overflow-x-auto">
              <div className="flex gap-1.5 whitespace-nowrap">
                {PREDEFINED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="rounded-full border border-molten-gold/20 bg-river-abyss px-2.5 py-1 text-[10px] text-steel hover:border-molten-gold hover:text-champagne transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-molten-gold/20 bg-river-abyss p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Rowan about Regatta..."
                className="flex-1 rounded-lg border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white placeholder-steel-dim focus:border-molten-gold focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-molten-gold text-obsidian disabled:opacity-40 transition-opacity"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Logic to ground Rowan's replies strictly in verified Regatta data
function generateRowanReply(query: string): Message {
  const q = query.toLowerCase();
  let text = '';
  const links: { label: string; url: string }[] = [];

  if (q.includes('mashaal') || q.includes('fire') || q.includes('torch')) {
    text = `The Mashaal Dance is the sacred climax of the Regatta. Starting at 20:15 in the Central River Arena, rowers execute synchronized geometric shapes with flaming torches in pitch darkness. It symbolizes unity and passing the flame of tradition across 99 editions.`;
    links.push({ label: 'Mashaal Details', url: '/events' });
  } else if (q.includes('schedule') || q.includes('timing') || q.includes('when') || q.includes('time')) {
    text = `The 99th Regatta schedule runs across Day (09:00 AM - 05:00 PM: Rowing Sculls, Telematches & Punts) and Night (06:30 PM - 09:30 PM: Arrow Formation, Kayak Ballet & Mashaal Dance).`;
    links.push({ label: 'Open Schedule', url: '/schedule' });
  } else if (q.includes('pass') || q.includes('ticket') || q.includes('entry') || q.includes('register')) {
    text = `Spectator entry requires a verified Digital Boarding Pass for riverbank crowd management. You can generate your personalised pass with a unique QR code on our Passes portal right now!`;
    links.push({ label: 'Generate Pass', url: '/passes' });
  } else if (q.includes('boathouse') || q.includes('venue') || q.includes('map') || q.includes('where') || q.includes('location')) {
    text = `The Regatta takes place at the historic COEP Boat Club, situated on the Mula River, Wellesley Road, Shivajinagar, Pune 411005. Check our interactive River Course Map for spectator stands, judges tower, and parking.`;
    links.push({ label: 'River Course Map', url: '/rivercourse' });
  } else if (q.includes('boat') || q.includes('fleet') || q.includes('scull') || q.includes('punt') || q.includes('kayak')) {
    text = `Our fleet spans Olympic Single & Double Sculls, Coxed Fours, traditional wooden punts, racing kayaks, and the ceremonial Mashaal craft. Inspect their dimensions and crew roles in our Boat Garage!`;
    links.push({ label: 'Inspect Fleet', url: '/boats' });
  } else if (q.includes('history') || q.includes('legacy') || q.includes('limca') || q.includes('1928')) {
    text = `Founded in 1928, COEP Regatta is entered in the Limca Book of Records as India's Oldest College Festival. For 99 uninterrupted years, over 12,000 spectators have gathered on the Mula riverbanks to witness collegiate athletic history.`;
    links.push({ label: 'Explore Logbook', url: '/legacy' });
  } else if (q.includes('team') || q.includes('secretary') || q.includes('coordinator') || q.includes('incharge')) {
    text = `The 99th Regatta Core is led by Regatta Incharge Mr. Satish S. Kumbhar, Secretary Sanket Khedkar, and Chief Coordinator Utkarsh More, supported by 12 student verticals spanning Safety, Races, VFX, and Design.`;
    links.push({ label: 'Meet Committee', url: '/team' });
  } else if (q.includes('quiz') || q.includes('spin') || q.includes('compass') || q.includes('game')) {
    text = `Try the Coxswain's Compass & Regatta Quiz! Spin our nautical brass helm to test your river knowledge and win digital collector badges.`;
    links.push({ label: 'Play Quiz', url: '/quiz' });
  } else {
    text = `As the Coxswain of the 99th Regatta, I can help you with race schedules, boat specifications, spectator passes, or historical records from 1928. Where shall we row?`;
    links.push({ label: 'View Events', url: '/events' }, { label: 'Get Pass', url: '/passes' });
  }

  return {
    id: `rowan-${Date.now()}`,
    sender: 'rowan',
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    links,
  };
}
