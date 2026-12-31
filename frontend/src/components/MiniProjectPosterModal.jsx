import React, { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';

const TEAM_MEMBERS = [
  { name: 'Vinaykumar', usn: '3GN24CS179' },
  { name: 'Vivek', usn: '3GN24CS182' },
  { name: 'Vaibhav', usn: '3GN24CS168' },
  { name: 'Sumit', usn: '3GN24CS156' },
];

const MiniProjectPosterModal = ({ isOpen, onClose }) => {
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#0a0a0f]/88 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EcoSwap Mini-Project Exhibition Poster"
    >
      <div className="min-h-full flex items-start sm:items-center justify-center py-6 px-3 sm:py-10 sm:px-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl mx-auto overflow-hidden rounded-[2rem] border border-white/10 text-white bg-[#14141d]/95 backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster"
            className="studio-glass-btn !p-0 !w-10 !h-10 absolute top-3.5 right-3.5 sm:top-6 sm:right-6 z-20 text-2xl leading-none font-normal"
          >
            ×
          </button>

          <div className="relative z-10 flex flex-col justify-between p-4 sm:p-8 md:p-10 gap-5 sm:gap-6 min-w-0 max-w-full">
            <header className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-5 sm:pr-14 rounded-2xl bg-[#0a0a0f]/80 border border-white/10 min-w-0 max-w-full">
              <div className="w-16 h-16 sm:w-24 sm:h-24 shrink-0 rounded-xl bg-white p-2 flex items-center justify-center border border-white/15">
                {!logoError ? (
                  <img
                    src="/gndec-logo.png"
                    alt="GNDEC Bidar Logo"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#0a0a0f]">
                    <GraduationCap className="w-8 h-8" />
                    <span className="font-mono text-[10px] font-bold tracking-widest mt-0.5">GNDEC</span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 max-w-full text-center sm:text-left space-y-2">
                <h2 className="font-display-cabinet text-base sm:text-2xl text-white uppercase leading-snug break-words max-w-full">
                  GURU NANAK DEV ENGINEERING COLLEGE, BIDAR
                </h2>
                <p className="inline-flex flex-wrap items-center justify-center sm:justify-start max-w-full px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#0ea5e9] font-mono text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-center sm:text-left break-words">
                  Department of Computer Science &amp; Engineering • 5th Semester Mini-Project (2026)
                </p>
              </div>
            </header>

            <section className="text-center flex flex-col items-center gap-2.5 px-2 py-2 min-w-0 max-w-full">
              <div className="inline-flex flex-wrap items-center justify-center gap-2 max-w-full text-center font-mono text-[#0ea5e9] text-[10px] font-bold tracking-[0.14em] sm:tracking-[0.2em] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#0ea5e9] animate-pulse shrink-0" />
                <span>Peer-to-Peer Campus &amp; City Exchange Platform</span>
              </div>
              <h1 className="font-display-cabinet shimmer-headline text-3xl sm:text-5xl md:text-6xl !tracking-tight max-w-full break-words leading-[0.95] uppercase m-0">
                EcoSwap
              </h1>
              <p className="text-xs sm:text-base font-light text-gray-300 max-w-full sm:max-w-xl leading-relaxed break-words">
                Smart Peer-to-Peer Item Exchange, Barter &amp; Campus Sustainability Network
              </p>
            </section>

            <main className="rounded-3xl p-4 sm:p-6 md:p-7 bg-[#0a0a0f]/75 border border-white/10 space-y-3 min-w-0 max-w-full">
              <div className="inline-flex flex-wrap items-center gap-2 max-w-full font-mono text-[#8B5CF6] text-[10px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase">
                <span>Problem Statement</span>
              </div>
              <h3 className="font-display-cabinet text-lg sm:text-2xl text-white uppercase break-words max-w-full">
                Bridging Campus Expenses &amp; Circular Reuse
              </h3>
              <p className="text-xs sm:text-base font-light leading-relaxed text-gray-300 break-words">
                Students frequently buy and discard{' '}
                <strong className="font-semibold text-white">
                  textbooks, calculators, lab gear, clothes, and batteries
                </strong>
                —leading to unnecessary expenses and waste due to the lack of a trusted, local exchange network.
              </p>
            </main>

            <footer className="rounded-3xl p-4 sm:p-6 bg-[#0a0a0f]/80 border border-white/10 space-y-4 min-w-0 max-w-full">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#0ea5e9]">
                  Project Team
                </span>
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-gray-400">
                  5th Semester CSE • GNDEC Bidar
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {TEAM_MEMBERS.map((member) => (
                  <div
                    key={member.usn}
                    className="flex items-center justify-between flex-wrap gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl bg-[#14141d] border border-white/10 min-w-0"
                  >
                    <span className="text-sm font-semibold text-white">{member.name}</span>
                    <span className="font-mono text-[10px] font-bold text-[#0ea5e9] tracking-[0.14em]">
                      {member.usn}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm min-w-0">
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-gray-400">
                  Under the Guidance of
                </span>
                <div className="text-white break-words">
                  <strong className="font-bold">Prof. Bhavana</strong>{' '}
                  <span className="text-gray-400">(Department of CSE, GNDEC Bidar)</span>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiniProjectPosterModal;
