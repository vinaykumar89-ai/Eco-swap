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
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#0D0D0F]/85 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EcoSwap Mini-Project Exhibition Poster"
    >
      <div className="min-h-full flex items-start sm:items-center justify-center py-6 px-3 sm:py-10 sm:px-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[820px] border border-[#0D0D0F] text-[#0D0D0F] bg-[#EFEFEE]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster"
            className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full bg-[#0D0D0F] text-[#EFEFEE] hover:opacity-85 flex items-center justify-center text-2xl leading-none font-normal transition cursor-pointer"
          >
            ×
          </button>

          <div className="relative z-10 flex flex-col justify-between p-6 sm:p-10 gap-6">
            <header className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-5 pr-12 sm:pr-14 bg-[#E4E4E2] border border-[#0D0D0F]/15">
              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-white p-2 flex items-center justify-center border border-[#0D0D0F]/15">
                {!logoError ? (
                  <img
                    src="/gndec-logo.png"
                    alt="GNDEC Bidar Logo"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#0D0D0F]">
                    <GraduationCap className="w-8 h-8" />
                    <span className="font-mono text-[10px] font-medium tracking-widest mt-0.5">GNDEC</span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <h2 className="font-archivo font-black text-lg sm:text-2xl tracking-[-0.03em] text-[#0D0D0F] uppercase leading-snug">
                  GURU NANAK DEV ENGINEERING COLLEGE, BIDAR
                </h2>
                <p className="inline-block px-3 py-1 border border-[#0D0D0F]/20 bg-[#EFEFEE] text-[#43444A] font-mono text-[10.5px] font-medium uppercase tracking-[0.14em]">
                  Department of Computer Science &amp; Engineering • 5th Semester Mini-Project (2026)
                </p>
              </div>
            </header>

            <section className="text-center flex flex-col items-center gap-2.5 px-2 py-2">
              <div className="inline-flex items-center gap-2 font-mono text-[#2F5BFF] text-[10.5px] font-medium tracking-[0.16em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F5BFF]" />
                <span>Peer-to-Peer Campus &amp; City Exchange Platform</span>
              </div>
              <h1 className="font-archivo font-black text-6xl sm:text-8xl tracking-[-0.055em] leading-[0.82] text-[#0D0D0F] uppercase">
                EcoSwap<span className="text-[#2F5BFF]">.</span>
              </h1>
              <p className="text-sm sm:text-base text-[#43444A] max-w-xl leading-relaxed">
                Smart Peer-to-Peer Item Exchange, Barter &amp; Campus Sustainability Network
              </p>
            </section>

            <main className="p-6 sm:p-7 bg-[#E4E4E2] border border-[#0D0D0F]/15 space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[#2F5BFF] text-[10.5px] font-medium tracking-[0.16em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F5BFF]" />
                <span>Problem Statement</span>
              </div>
              <h3 className="font-archivo font-extrabold text-xl sm:text-2xl text-[#0D0D0F] tracking-[-0.03em]">
                Bridging Campus Expenses &amp; Circular Reuse
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#43444A]">
                Students frequently buy and discard{' '}
                <strong className="font-bold text-[#0D0D0F]">
                  textbooks, calculators, lab gear, clothes, and batteries
                </strong>
                —leading to unnecessary expenses and waste due to the lack of a trusted, local exchange network.
              </p>
            </main>

            <footer className="p-5 sm:p-6 bg-[#0D0D0F] text-[#EFEFEE] border border-[#0D0D0F] space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-mono text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#7C97FF]">
                  Project Team
                </span>
                <span className="font-mono text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#EFEFEE]/70">
                  5th Semester CSE • GNDEC Bidar
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 border-t border-l border-[#EFEFEE]/15">
                {TEAM_MEMBERS.map((member) => (
                  <div
                    key={member.usn}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 border-r border-b border-[#EFEFEE]/15"
                  >
                    <span className="text-sm font-bold text-[#EFEFEE]">{member.name}</span>
                    <span className="font-mono text-[11px] font-medium text-[#7C97FF] tracking-[0.14em]">
                      {member.usn}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#EFEFEE]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
                <span className="font-mono text-[10.5px] font-medium tracking-[0.15em] uppercase text-[#EFEFEE]/70">
                  Under the Guidance of
                </span>
                <div className="text-[#EFEFEE]">
                  <strong className="font-bold">Prof. Bhavana</strong>{' '}
                  <span className="text-[#EFEFEE]/75">(Department of CSE, GNDEC Bidar)</span>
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
