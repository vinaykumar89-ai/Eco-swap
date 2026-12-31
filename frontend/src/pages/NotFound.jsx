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
    <section className="studio-feature-card w-full max-w-3xl mx-auto text-center py-12 sm:py-14 px-4 sm:px-6 space-y-6 mt-8 sm:mt-12 min-w-0">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-[#0a0a0f]/80 border border-white/20 flex items-center justify-center text-[#0ea5e9]">
        <AlertTriangle className="w-7 h-7" />
      </div>
      <div className="min-w-0 max-w-full">
        <span className="studio-mono-label text-[#8B5CF6]">404 • Not Found</span>
        <h1 className="font-display-cabinet text-3xl sm:text-4xl md:text-6xl uppercase text-white mt-3 leading-none break-words max-w-full">
          Page Not Found on EcoSwap
        </h1>
        <p className="studio-body-copy text-sm md:text-base mt-3 max-w-md mx-auto">
          The route you requested does not exist or may have moved. Return to EcoSwap below.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const targetPage = !isLoggedIn && sec.authOnly ? 'login' : sec.page;
          const targetPath = !isLoggedIn && sec.authOnly ? '/login' : sec.path;
          return (
            <button
              key={sec.label}
              type="button"
              onClick={() => onNavigate(targetPage, sec.tab, targetPath)}
              className={sec.tab === 'dashboard' ? 'studio-gradient-btn' : 'studio-glass-btn'}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default NotFound;
