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
      className="fixed inset-0 z-[1200] overflow-y-auto overscroll-contain bg-[#01472e]/70 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EcoSwap Mini-Project Exhibition Poster"
    >
      <div className="min-h-full flex items-start sm:items-center justify-center py-6 px-3 sm:py-10 sm:px-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[820px] rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden border-2 border-[#a3b18a] shadow-forest text-[#01472e] bg-[#ccd5ae]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[2rem] border border-[#01472e]/15"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster"
            className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full bg-[#01472e] border border-[#fefae0]/40 text-[#fefae0] hover:bg-[#fefae0] hover:text-[#01472e] flex items-center justify-center text-2xl leading-none font-semibold shadow-forest transition cursor-pointer"
          >
            ×
          </button>

          <div className="relative z-10 flex flex-col justify-between p-6 sm:p-10 gap-6 sm:gap-7">
            <header className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-5 pr-12 sm:pr-14 rounded-[2rem] bg-[#fefae0] border border-[#a3b18a] shadow-forest">
              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-white p-2 flex items-center justify-center border border-[#a3b18a]">
                {!logoError ? (
                  <img
                    src="/gndec-logo.png"
                    alt="GNDEC Bidar Logo"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#01472e]">
                    <GraduationCap className="w-8 h-8" />
                    <span className="text-[10px] font-bold tracking-widest mt-0.5">GNDEC</span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <h2 className="font-anton text-lg sm:text-2xl tracking-tight text-[#01472e] uppercase leading-snug">
                  GURU NANAK DEV ENGINEERING COLLEGE, BIDAR
                </h2>
                <p className="inline-block px-4 py-1.5 rounded-full bg-[#e9edc9] border border-[#a3b18a] text-[#01472e] text-[10px] font-bold uppercase tracking-[0.2em]">
                  Department of Computer Science &amp; Engineering • 5th Semester Mini-Project (2026)
                </p>
              </div>
            </header>

            <section className="text-center flex flex-col items-center gap-2.5 sm:gap-3 px-2">
              <span className="px-4 py-1.5 rounded-full bg-[#fefae0] border border-[#a3b18a] text-[#01472e] text-[10px] font-bold tracking-[0.28em] uppercase">
                Peer-to-Peer Campus &amp; City Exchange Platform
              </span>
              <h1 className="font-anton text-6xl sm:text-8xl tracking-tight leading-[0.85] text-[#01472e] uppercase">
                EcoSwap
              </h1>
              <p className="text-sm sm:text-lg font-medium text-[#01472e]/85 max-w-xl leading-snug">
                Smart Peer-to-Peer Item Exchange, Barter &amp; Campus Sustainability Network
              </p>
            </section>

            <main className="rounded-[2.5rem] p-6 sm:p-8 bg-[#e9edc9] border border-[#a3b18a] shadow-forest space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#01472e] text-[#fefae0] text-[10px] font-bold tracking-[0.25em] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#ccd5ae]" />
                <span>Problem Statement</span>
              </div>
              <h3 className="font-anton text-2xl sm:text-3xl text-[#01472e] uppercase tracking-tight">
                Bridging Campus Expenses &amp; Circular Reuse
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#01472e]/90">
                Students frequently buy and discard{' '}
                <strong className="font-bold text-[#01472e]">
                  textbooks, calculators, lab gear, clothes, and batteries
                </strong>
                —leading to unnecessary expenses and waste due to the lack of a trusted, local exchange network.
              </p>
            </main>

            <footer className="rounded-[2rem] p-5 sm:p-6 bg-[#01472e] text-[#ccd5ae] border border-[#01472e] shadow-forest space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#fefae0]">
                  Project Team
                </span>
                <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#ccd5ae]/80">
                  5th Semester CSE • GNDEC Bidar
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {TEAM_MEMBERS.map((member) => (
                  <div
                    key={member.usn}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#fefae0]/10 border border-[#ccd5ae]/25"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#fefae0]">{member.name}</span>
                    <span className="text-[11px] font-bold text-[#01472e] px-2.5 py-1 rounded-full bg-[#ccd5ae] tracking-[0.14em]">
                      {member.usn}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#ccd5ae]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
                <span className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#ccd5ae]/80">
                  Under the Guidance of
                </span>
                <div className="text-[#fefae0]">
                  <strong className="font-bold">Prof. Bhavana</strong>{' '}
                  <span className="text-[#ccd5ae]">(Department of CSE, GNDEC Bidar)</span>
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
