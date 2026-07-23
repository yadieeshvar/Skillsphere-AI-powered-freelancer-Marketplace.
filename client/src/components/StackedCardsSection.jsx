import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const FEATURES = [
  {
    id: 1,
    number: '01',
    title: 'AI-Powered Matching',
    subtitle: 'Smart recommendations that understand your project',
    description:
      'Surface the right people based on skills, availability, and reputation for faster hiring.',
    highlight: '95% confidence score',
    details: [
      'Skill and availability matching',
      'Verified reviews and past delivery records',
      'Auto-ranked top candidates',
    ],
    color: '#3b82f6',
  },
  {
    id: 2,
    number: '02',
    title: 'Hyperlocal First',
    subtitle: 'Connect with nearby talent in your timezone',
    description:
      'Move faster with professionals who are available when you are and understand your local needs.',
    highlight: 'Faster responses, better sync',
    details: ['Region-based search filters', 'Timezone-aware availability', 'Local project readiness'],
    color: '#06b6d4',
  },
  {
    id: 3,
    number: '03',
    title: 'Milestone Payments',
    subtitle: 'Keep funds secure until work is complete',
    description:
      'Release payments only after milestones are approved so both clients and freelancers stay protected.',
    highlight: 'Escrow-backed workflow',
    details: ['Protected milestone funding', 'Approval release controls', 'Built for trust and repeat work'],
    color: '#8b5cf6',
  },
  {
    id: 4,
    number: '04',
    title: 'Real-Time Chat',
    subtitle: 'Stay on one platform with every update',
    description:
      'Keep project details, files, and approvals together so nothing gets lost between messages.',
    highlight: 'One conversation for every task',
    details: ['Threaded updates and files', 'Approval-ready conversations', 'Built-in collaboration context'],
    color: '#f59e0b',
  },
  {
    id: 5,
    number: '05',
    title: 'Reputation Engine',
    subtitle: 'Trust every choice with transparent ratings',
    description:
      'Review completed work, client feedback, and profile highlights before hiring your next expert.',
    highlight: 'Transparent performance data',
    details: ['Verified ratings and feedback', 'Portfolio and work history', 'Quality-first hiring signals'],
    color: '#ef4444',
  },
];

export default function StackedCardsSection({ darkMode = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % FEATURES.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, []);

  const handlePrevious = () => setCurrentIndex((p) => (p - 1 + FEATURES.length) % FEATURES.length);
  const handleNext = () => setCurrentIndex((p) => (p + 1) % FEATURES.length);

  const cardWidth = 340;
  const offsetStep = 56;

  return (
    <section className={`scroll-reveal scroll-zoom w-full my-12 px-6 py-10 rounded-3xl ${darkMode ? 'bg-slate-900' : 'bg-gradient-to-b from-slate-50 to-white'} shadow-2xl`}>
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
          Everything you need to hire fast, collaborate clearly, and ship with confidence.
        </h2>
      </div>

      <div className="relative flex flex-col items-center">
        <div className="relative w-full flex justify-center" style={{ minHeight: '400px', width: '100%', margin: '0 auto' }}>
          {FEATURES.map((feature, index) => {
            // signed difference so transitions are smooth when wrapping
            let raw = (index - currentIndex + FEATURES.length) % FEATURES.length;
            if (raw > Math.floor(FEATURES.length / 2)) raw -= FEATURES.length;
            const signed = raw; // -2, -1, 0, 1, 2 for a 5-item set
            const abs = Math.abs(signed);
            const visible = abs <= 2 || signed === 0; // always render active card
            const x = signed * offsetStep; // numeric x for framer-motion
            const scale = abs === 0 ? 1 : 1 - abs * 0.04;
            const zIndex = 300 - abs * 20;
            const contentOpacity = abs === 0 ? 1 : 0; // background cards hide content to avoid bleed

            const bgClass = darkMode ? 'bg-slate-700 text-slate-100 ring-1 ring-white/6' : 'bg-white text-slate-900';

            if (!visible) return null;

            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, x: `calc(-50% + ${x}px)`, scale: 0.95 }}
                animate={{ opacity: 1, x: `calc(-50% + ${x}px)`, scale }}
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                style={{ left: '50%', zIndex }}
                className="absolute"
                onClick={() => {
                  if (signed === 0) setCurrentIndex((p) => (p + 1) % FEATURES.length);
                }}
              >
                <div
                  className={`${bgClass} rounded-3xl border ${darkMode ? 'border-white/10' : 'border-slate-200'} shadow-2xl w-[340px] min-h-[380px] p-8 flex flex-col`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold tracking-wider" style={{ color: feature.color }}>
                      {feature.number}
                    </span>
                    <span className="text-xs text-slate-400">{index + 1}/{FEATURES.length}</span>
                  </div>

                  <div style={{ opacity: contentOpacity }} className="transition-opacity duration-300">
                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed mb-4">{feature.subtitle}</p>

                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{feature.description}</p>

                    <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-3 mt-2">
                      {feature.details.map((d, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="mt-1 text-blue-500 font-bold">•</span>
                          <span className="leading-snug">{d}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 pt-6 flex items-center justify-between">
                      <div className="text-sm text-slate-500">{feature.highlight}</div>
                      <div className="text-sm text-slate-400">&nbsp;</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button
            onClick={handlePrevious}
            className={`px-4 py-2 rounded-full ${darkMode ? 'bg-white/6 text-white border border-white/10 hover:bg-white/10' : 'bg-slate-900 text-white hover:bg-slate-800'} transition`}
            aria-label="Previous"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.293 16.293a1 1 0 010-1.414L15.586 11H4a1 1 0 110-2h11.586l-3.293-3.879a1 1 0 111.518-1.296l5 5.879a1 1 0 010 1.296l-5 5.879a1 1 0 01-1.518 0z" clipRule="evenodd" />
            </svg>
          </button>

          <button
            onClick={handleNext}
            className={`px-4 py-2 rounded-full ${darkMode ? 'bg-white/6 text-white border border-white/10 hover:bg-white/10' : 'bg-slate-900 text-white hover:bg-slate-800'} transition`}
            aria-label="Next"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-180" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.293 16.293a1 1 0 010-1.414L15.586 11H4a1 1 0 110-2h11.586l-3.293-3.879a1 1 0 111.518-1.296l5 5.879a1 1 0 010 1.296l-5 5.879a1 1 0 01-1.518 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
