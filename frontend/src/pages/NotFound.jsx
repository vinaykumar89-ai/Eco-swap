import React from 'react';
import { Home, ShoppingBag, PlusCircle, BookOpen, Package, Search, MessageCircle, Sparkles, AlertTriangle } from 'lucide-react';

const NotFound = ({ isLoggedIn, onNavigate }) => {
  const sections = [
    { label: isLoggedIn ? 'Dashboard' : 'Home', page: 'home', tab: 'dashboard', path: '/', icon: Home },
    { label: 'Marketplace', page: 'home', tab: 'swap', path: '/marketplace', icon: ShoppingBag, authOnly: true },
    { label: 'List Item', page: 'home', tab: 'sell', path: '/sell', icon: PlusCircle, authOnly: true },
    { label: 'Academics', page: 'home', tab: 'academics', path: '/academics', icon: BookOpen, authOnly: true },
    { label: 'Bundles', page: 'home', tab: 'bundles', path: '/bundles', icon: Package, authOnly: true },
    { label: 'Lost & Found', page: 'home', tab: 'lostfound', path: '/lost-found', icon: Search, authOnly: true },
    { label: 'Chats', page: 'home', tab: 'messages', path: '/chats', icon: MessageCircle, authOnly: true },
    { label: 'Ask AI', page: 'home', tab: 'askai', path: '/ask-ai', icon: Sparkles, authOnly: true },
  ];

  return (
    <section className="card max-w-2xl mx-auto text-center py-12 px-6 space-y-6">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
        <AlertTriangle className="w-7 h-7" />
      </div>
      <div>
        <span className="badge-condition giveaway-tag">404 • Not Found</span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-100 mt-4">
          Page Not Found on EcoSwap
        </h1>
        <p className="text-slate-400 text-sm md:text-base mt-2 max-w-md mx-auto">
          The route you requested does not exist or may have moved. Jump back to the main EcoSwap exchange below.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 pt-2">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const targetPage = !isLoggedIn && sec.authOnly ? 'login' : sec.page;
          const targetPath = !isLoggedIn && sec.authOnly ? '/login' : sec.path;
          return (
            <button
              key={sec.label}
              type="button"
              onClick={() => onNavigate(targetPage, sec.tab, targetPath)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                sec.tab === 'dashboard'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                  : 'bg-white/[0.05] border border-white/15 text-slate-200 hover:border-emerald-400/40 hover:text-emerald-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default NotFound;
