import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Award, CheckCircle2, RotateCcw, Sparkles, HelpCircle } from 'lucide-react';
import PageWrapper from '@/components/ui/PageWrapper';
import SectionHeader from '@/components/ui/SectionHeader';
import Button from '@/components/ui/Button';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const REGATTA_QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'In which year was the COEP Boat Club founded on the Mula River?',
    options: ['1915', '1928', '1947', '1962'],
    correctIndex: 1,
    explanation: 'The COEP Boat Club was established in 1928, making the Regatta officially 99 years old.',
  },
  {
    id: 2,
    question: 'What is the signature night performance where rowers carry blazing torches on dark waters?',
    options: ['Agni Pariksha', 'Mashaal Dance', 'Torch Sprint', 'Fire sculls'],
    correctIndex: 1,
    explanation: 'The Mashaal Dance is the sacred soul of the Regatta, originating in the 1940s.',
  },
  {
    id: 3,
    question: 'In which national record book is the COEP Regatta certified as India’s Oldest College Festival?',
    options: ['Guinness World Records', 'Limca Book of Records', 'Asian Book of Records', 'India Book of Records'],
    correctIndex: 1,
    explanation: 'COEP Regatta is officially certified in the Limca Book of Records for continuous uninterrupted editions.',
  },
  {
    id: 4,
    question: 'What traditional river craft is propelled using 14.5-foot bamboo poles against the riverbed?',
    options: ['Dragon Boat', 'Canoe', 'Traditional Punt', 'Single Scull'],
    correctIndex: 2,
    explanation: 'Punts are flat-bottomed wooden boats propelled by pushing long poles against the shallow riverbed to create pyramids.',
  },
  {
    id: 5,
    question: 'What is the length of the official competitive rowing sprint course on the Mula River?',
    options: ['250 meters', '500 meters', '1000 meters', '2000 meters'],
    correctIndex: 1,
    explanation: 'The Regatta sprint course is a razor-sharp 500m straight stretch ending right in front of the Judges Tower.',
  },
];

export default function QuizPage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Compass spin animation state
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const handleSpinCompass = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    const newRot = rotation + 720 + Math.floor(Math.random() * 360);
    setRotation(newRot);
    setTimeout(() => {
      setIsSpinning(false);
    }, 1200);
  };

  const handleSelectOption = (idx: number) => {
    if (showAnswer) return;
    setSelectedOption(idx);
    setShowAnswer(true);

    if (idx === REGATTA_QUESTIONS[currentIdx]?.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx < REGATTA_QUESTIONS.length - 1) {
      setCurrentIdx((c) => c + 1);
      setSelectedOption(null);
      setShowAnswer(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setScore(0);
    setIsFinished(false);
  };

  const currentQ = REGATTA_QUESTIONS[currentIdx];

  return (
    <PageWrapper className="min-h-screen bg-obsidian px-6 pt-32 pb-24 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          kicker="Gamification & Trivia"
          title="The Coxswain's Compass"
          subtitle="Test your nautical knowledge of 99 years of Regatta history, Olympic sculls, and Mula River traditions."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Compass Graphic Column */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border-4 border-molten-gold/40 bg-river-abyss p-4 shadow-[0_0_50px_rgba(212,175,55,0.2)]">
              {/* Outer compass ring */}
              <div className="absolute inset-2 rounded-full border border-dashed border-molten-gold/30" />

              {/* Rotating Compass Needle */}
              <motion.div
                animate={{ rotate: rotation }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="relative flex h-full w-full items-center justify-center"
              >
                <div className="h-44 w-2 rounded-full bg-gradient-to-t from-water-cyan via-champagne to-mashaal-ember shadow-lg" />
                <div className="absolute h-8 w-8 rounded-full bg-molten-gold border-2 border-obsidian flex items-center justify-center text-obsidian">
                  <Compass size={18} />
                </div>
              </motion.div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleSpinCompass}
              disabled={isSpinning}
              className="mt-6 flex items-center gap-2"
            >
              <RotateCcw size={14} className={isSpinning ? 'animate-spin' : ''} />
              <span>Spin the Nautical Helm</span>
            </Button>
          </div>

          {/* Quiz Card Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-molten-gold/25 bg-river-abyss p-8 shadow-2xl">
              {!isFinished && currentQ ? (
                <div>
                  <div className="flex items-center justify-between border-b border-molten-gold/20 pb-4 mb-6">
                    <span className="font-mono text-xs uppercase tracking-widest text-molten-gold">
                      Question {currentIdx + 1} of {REGATTA_QUESTIONS.length}
                    </span>
                    <span className="rounded-full bg-molten-gold/15 px-3 py-0.5 text-xs font-mono font-bold text-champagne">
                      Score: {score}
                    </span>
                  </div>

                  <h3 className="font-cinzel text-xl font-bold text-white mb-6">
                    {currentQ.question}
                  </h3>

                  {/* Options */}
                  <div className="space-y-3">
                    {currentQ.options.map((opt, i) => {
                      let btnStyle = 'border-molten-gold/20 bg-river-surface/50 text-steel hover:border-molten-gold hover:text-white';
                      if (showAnswer) {
                        if (i === currentQ.correctIndex) {
                          btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
                        } else if (i === selectedOption) {
                          btnStyle = 'border-red-500 bg-red-950/40 text-red-200';
                        }
                      }
                      return (
                        <button
                          key={i}
                          disabled={showAnswer}
                          onClick={() => handleSelectOption(i)}
                          className={`w-full rounded-2xl border p-4 text-left text-xs font-semibold transition-all ${btnStyle}`}
                        >
                          <span className="font-mono mr-2">{String.fromCharCode(65 + i)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation banner */}
                  {showAnswer && (
                    <div className="mt-6 rounded-2xl border border-molten-gold/20 bg-river-surface/70 p-4 text-xs text-champagne">
                      <p className="font-bold mb-1">Rowan Explains:</p>
                      <p className="text-steel font-light">{currentQ.explanation}</p>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleNextQuestion}
                        className="mt-4"
                      >
                        {currentIdx < REGATTA_QUESTIONS.length - 1 ? 'Next Question' : 'View Results'}
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                /* Results Screen */
                <div className="text-center py-6">
                  <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-molten-gold/20 text-molten-gold mb-4">
                    <Award size={36} />
                  </div>
                  <h3 className="font-cinzel text-2xl font-bold text-gradient-gold">
                    Challenge Completed!
                  </h3>
                  <p className="font-mono text-3xl font-bold text-champagne mt-2">
                    {score} / {REGATTA_QUESTIONS.length}
                  </p>
                  <p className="mt-3 text-xs text-steel max-w-sm mx-auto">
                    {score >= 4
                      ? 'Exceptional rowing knowledge! You have earned the title: "Master of the Mula River".'
                      : 'Good effort, sailor! Review the Logbook of Legends to sharpen your nautical trivia.'}
                  </p>
                  <Button variant="primary" size="md" onClick={handleRestart} className="mt-6">
                    Retake Quiz
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
