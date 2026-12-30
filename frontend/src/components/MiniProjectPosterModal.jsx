import React, { useState } from 'react';
import { Printer, X, GraduationCap } from 'lucide-react';

const TEAM_MEMBERS = [
  { name: 'Vinaykumar', usn: '3GN24CS179' },
  { name: 'Vivek', usn: '3GN24CS182' },
  { name: 'Vaibhav', usn: '3GN24CS168' },
  { name: 'Sumit', usn: '3GN24CS156' },
];

const MiniProjectPosterModal = ({ isOpen, onClose }) => {
  const [logoError, setLogoError] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="poster-modal-overlay fixed inset-0 z-[1200] bg-black/80 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="EcoSwap Mini-Project Exhibition Poster"
    >
      <div
        className="poster-modal-toolbar w-full max-w-[820px] flex items-center justify-between gap-3 mb-3 px-4 py-2.5 rounded-2xl bg-[#0b1416]/95 border border-emerald-400/25 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-xs sm:text-sm font-semibold text-emerald-300 tracking-wide">
          A3 Exhibition Poster Preview
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-400 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Poster"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-slate-200 text-xs sm:text-sm font-semibold hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div
        id="printable-mini-project-poster"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[820px] rounded-3xl overflow-hidden border border-emerald-400/30 shadow-2xl text-slate-100"
        style={{
          aspectRatio: '297 / 420',
          background:
            'radial-gradient(circle at 18% 12%, rgba(16, 185, 129, 0.16) 0%, transparent 45%), radial-gradient(circle at 86% 45%, rgba(52, 211, 153, 0.12) 0%, transparent 48%), linear-gradient(155deg, #0b1416 0%, #0d1a1d 50%, #0f1f22 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(52, 211, 153, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(52, 211, 153, 0.04) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-2xl border border-emerald-400/20"
        />

        <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 gap-5 sm:gap-7">
          {/* Header */}
          <header className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 sm:p-5 rounded-2xl bg-[#0f1f22]/75 border border-emerald-400/25 shadow-lg">
            <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-white p-2 flex items-center justify-center border-2 border-emerald-400/50 shadow-md">
              {!logoError ? (
                <img
                  src="/gndec-logo.png"
                  alt="GNDEC Bidar Logo"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#0b2a6f]">
                  <GraduationCap className="w-8 h-8" />
                  <span className="text-[10px] font-extrabold tracking-wider mt-0.5">GNDEC</span>
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2">
              <h2 className="text-sm sm:text-lg md:text-xl font-extrabold tracking-wide text-white uppercase leading-snug">
                GURU NANAK DEV ENGINEERING COLLEGE, BIDAR
              </h2>
              <p className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] sm:text-xs font-semibold">
                Department of Computer Science &amp; Engineering • 5th Semester Mini-Project (2026)
              </p>
            </div>
          </header>

          {/* Hero Title */}
          <section className="text-center flex flex-col items-center gap-2.5 sm:gap-3 px-2">
            <span className="px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase">
              Peer-to-Peer Campus &amp; City Exchange Platform
            </span>
            <h1
              className="text-5xl sm:text-7xl font-black tracking-tight leading-none"
              style={{
                background: 'linear-gradient(135deg, #34d399 0%, #a7f3d0 45%, #ffffff 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              EcoSwap
            </h1>
            <p className="text-sm sm:text-lg font-medium text-slate-300 max-w-xl leading-snug">
              Smart Peer-to-Peer Item Exchange, Barter &amp; Campus Sustainability Network
            </p>
          </section>

          {/* Center Featured Problem Statement Card */}
          <main className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#102427]/90 to-[#0b1619]/90 border border-emerald-400/35 shadow-xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981]" />
              <span>Problem Statement</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              Bridging Campus Expenses &amp; Circular Reuse
            </h3>
            <p className="text-sm sm:text-lg leading-relaxed text-slate-200">
              Students frequently buy and discard{' '}
              <span className="text-emerald-300 font-semibold">
                textbooks, calculators, lab gear, clothes, and batteries
              </span>
              —leading to unnecessary expenses and waste due to the lack of a trusted, local exchange network.
            </p>
          </main>

          {/* Bottom Footer Bar: Team & Guidance */}
          <footer className="rounded-2xl p-5 sm:p-6 bg-[#0d1a1d]/85 border border-emerald-400/30 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase text-emerald-400">
                Project Team
              </span>
              <span className="text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-slate-400">
                5th Semester CSE • GNDEC Bidar
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.usn}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-emerald-400/20"
                >
                  <span className="text-sm sm:text-base font-bold text-white">{member.name}</span>
                  <span className="text-xs sm:text-sm font-bold text-emerald-300 px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 tracking-wider">
                    {member.usn}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-emerald-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="font-semibold tracking-wider uppercase text-slate-400">
                Under the Guidance of
              </span>
              <div className="text-slate-100">
                <strong className="font-extrabold text-white">Prof. Bhavana</strong>{' '}
                <span className="text-emerald-300 font-medium">(Department of CSE, GNDEC Bidar)</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default MiniProjectPosterModal;
