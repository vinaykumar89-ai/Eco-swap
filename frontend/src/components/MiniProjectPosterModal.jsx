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
      className="fixed inset-0 z-[1200] overflow-y-auto overscroll-contain bg-[#050505]/90 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EcoSwap Mini-Project Exhibition Poster"
    >
      <div className="min-h-full flex items-start sm:items-center justify-center py-6 px-3 sm:py-10 sm:px-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[820px] rounded-2xl border border-white/10 text-white bg-[#111111]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster"
            className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full bg-[#050505] border border-white/20 text-white hover:scale-105 flex items-center justify-center text-2xl leading-none font-normal transition cursor-pointer"
          >
            ×
          </button>

          <div className="relative z-10 flex flex-col justify-between p-6 sm:p-10 gap-6">
            <header className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-5 pr-12 sm:pr-14 rounded-xl bg-[#050505] border border-white/10">
              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl bg-white p-2 flex items-center justify-center border border-white/15">
                {!logoError ? (
                  <img
                    src="/gndec-logo.png"
                    alt="GNDEC Bidar Logo"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#050505]">
                    <GraduationCap className="w-8 h-8" />
                    <span className="text-[10px] font-bold tracking-widest mt-0.5">GNDEC</span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <h2 className="font-black text-lg sm:text-2xl tracking-tight text-white uppercase leading-snug">
                  GURU NANAK DEV ENGINEERING COLLEGE, BIDAR
                </h2>
                <p className="inline-block px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#999999] text-[10.5px] font-bold uppercase tracking-[0.2em]">
                  Department of Computer Science &amp; Engineering • 5th Semester Mini-Project (2026)
                </p>
              </div>
            </header>

            <section className="text-center flex flex-col items-center gap-2.5 px-2 py-2">
              <div className="inline-flex items-center gap-2 text-[#06B6D4] text-[11px] font-bold tracking-[0.2em] uppercase">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>Peer-to-Peer Campus &amp; City Exchange Platform</span>
              </div>
              <h1 className="font-black text-6xl sm:text-8xl tracking-[-0.04em] leading-[0.9] text-white uppercase">
                EcoSwap
              </h1>
              <p className="text-sm sm:text-base font-light text-[#999999] max-w-xl leading-relaxed">
                Smart Peer-to-Peer Item Exchange, Barter &amp; Campus Sustainability Network
              </p>
            </section>

            <main className="rounded-xl p-6 sm:p-7 bg-[#0B0216] border border-white/10 space-y-3">
              <div className="inline-flex items-center gap-2 text-[#EC4899] text-[11px] font-bold tracking-[0.2em] uppercase">
                <span>Problem Statement</span>
              </div>
              <h3 className="font-black text-xl sm:text-2xl text-white uppercase tracking-tight">
                Bridging Campus Expenses &amp; Circular Reuse
              </h3>
              <p className="text-sm sm:text-base font-light leading-relaxed text-[#999999]">
                Students frequently buy and discard{' '}
                <strong className="font-semibold text-white">
                  textbooks, calculators, lab gear, clothes, and batteries
                </strong>
                —leading to unnecessary expenses and waste due to the lack of a trusted, local exchange network.
              </p>
            </main>

            <footer className="rounded-xl p-5 sm:p-6 bg-[#050505] border border-white/10 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#06B6D4]">
                  Project Team
                </span>
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#999999]">
                  5th Semester CSE • GNDEC Bidar
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TEAM_MEMBERS.map((member) => (
                  <div
                    key={member.usn}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#111111] border border-white/10"
                  >
                    <span className="text-sm font-semibold text-white">{member.name}</span>
                    <span className="text-[11px] font-bold text-[#999999] tracking-[0.16em]">
                      {member.usn}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#999999]">
                  Under the Guidance of
                </span>
                <div className="text-white">
                  <strong className="font-bold">Prof. Bhavana</strong>{' '}
                  <span className="text-[#999999]">(Department of CSE, GNDEC Bidar)</span>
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
