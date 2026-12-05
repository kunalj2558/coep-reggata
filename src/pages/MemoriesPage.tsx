import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Send, CheckCircle2, History, Sparkles } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';
import PhotoStripStudio from '@/components/memories/PhotoStripStudio';

interface Memory {
  id: string;
  author: string;
  role: string;
  year: string;
  story: string;
  likes: number;
}

const INITIAL_MEMORIES: Memory[] = [
  {
    id: 'mem-1',
    author: 'Sunil Deshpande',
    role: 'COEP Rower (Batch of 1984)',
    year: '1983',
    story: 'Practicing at 5:00 AM in biting winter chill on the Mula. The fog was so thick you could only hear the stroke rhythm from the coxswain. The feeling of lifting the shell out of the water after a victorious dash is something I carry with me 40 years later.',
    likes: 42,
  },
  {
    id: 'mem-2',
    author: 'Neha Kulkarni',
    role: 'Kayak Ballet Choreographer (Batch of 2018)',
    year: '2018',
    story: 'We spent 3 months synchronizing paddle spins to classical raag percussion. When the riverbank went completely dark and our LED oars illuminated the Mula, the roar of 12,000 spectators gave me goosebumps. Pure magic.',
    likes: 38,
  },
  {
    id: 'mem-3',
    author: 'Rajendra Joshi',
    role: 'Mashaal Fire Bearer (Batch of 1996)',
    year: '1995',
    story: 'Holding a blazing torch while standing balanced on a floating wooden punt requires absolute trust in your crew. The heat on your face and the cold water below your feet — that is the spirit of COEP Regatta.',
    likes: 56,
  },
];

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [year, setYear] = useState('');
  const [story, setStory] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleLike = (id: string) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, likes: m.likes + 1 } : m))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author || !story) return;

    const newMem: Memory = {
      id: `mem-${Date.now()}`,
      author,
      role: role || 'Regatta Spectator',
      year: year || '2026',
      story,
      likes: 1,
    };

    setMemories([newMem, ...memories]);
    setSubmitted(true);
    setAuthor('');
    setRole('');
    setYear('');
    setStory('');
  };

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          kicker="Community Voices"
          title="Regatta Memories Wall"
          subtitle="Stories, reminiscences, and tributes from alumni rowers and spectators spanning 99 editions."
        />

        {/* Interactive Heritage Photo Strip Studio */}
        <div className="mb-14">
          <PhotoStripStudio />
        </div>

        {/* Submission Form Card */}
        <div className="mb-16 rounded-3xl border border-molten-gold/30 bg-river-abyss p-8 shadow-xl">
          <h3 className="font-cinzel text-xl font-bold text-champagne mb-2 flex items-center gap-2">
            <Sparkles size={16} className="text-molten-gold" />
            <span>Submit Your Regatta Memory</span>
          </h3>
          <p className="text-xs text-steel mb-6">
            Share your story as a rower, volunteer, or spectator to be preserved in the official 99th Regatta digital archive.
          </p>

          {submitted && (
            <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>Thank you! Your memory has been added to the community wall.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Ramesh Patwardhan"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Batch or Affiliation
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Rower (Batch of 2002)"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                  Regatta Year / Era
                </label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="e.g. 2001 or 73rd Regatta"
                  className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                Your Story or Tribute *
              </label>
              <textarea
                required
                rows={3}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="What moment on the Mula river will you never forget?"
                className="w-full rounded-xl border border-molten-gold/20 bg-river-surface px-3 py-2 text-xs text-white focus:border-molten-gold focus:outline-none"
              />
            </div>

            <Button variant="primary" size="sm" type="submit">
              Post Memory to Archive
            </Button>
          </form>
        </div>

        {/* Memories Feed */}
        <div className="space-y-6">
          {memories.map((mem) => (
            <motion.div
              key={mem.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-molten-gold/15 bg-river-abyss p-6 shadow-md transition-all hover:border-molten-gold/30"
            >
              <div className="flex items-center justify-between border-b border-river-mist/30 pb-3 mb-4">
                <div>
                  <h4 className="font-cinzel text-sm font-bold text-champagne">{mem.author}</h4>
                  <p className="text-[10px] text-steel-dim">{mem.role}</p>
                </div>
                <span className="font-mono text-xs text-molten-gold font-bold">
                  Year {mem.year}
                </span>
              </div>

              <p className="font-playfair text-sm italic text-slate-200 leading-relaxed font-light">
                &ldquo;{mem.story}&rdquo;
              </p>

              <div className="mt-4 pt-3 flex items-center justify-between text-xs text-steel-dim">
                <button
                  onClick={() => handleLike(mem.id)}
                  className="flex items-center gap-1.5 text-steel hover:text-red-400 transition-colors"
                >
                  <Heart size={14} className="text-red-400" />
                  <span>{mem.likes} Tributes</span>
                </button>
                <span className="font-mono text-[10px] text-steel-dim">Verified Community Archive</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
