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
    <section className="bg-[#111111] border border-white/10 backdrop-blur-md rounded-2xl max-w-3xl mx-auto text-center py-14 px-6 space-y-6 mt-12">
      <div className="mx-auto w-14 h-14 rounded-xl bg-[#050505] border border-white/10 flex items-center justify-center text-[#EC4899]">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <div>
        <span className="secondary-label text-[#06B6D4]">404 • Not Found</span>
        <h1 className="font-black text-4xl md:text-5xl uppercase tracking-tight text-white mt-3 leading-none">
          Page Not Found on EcoSwap
        </h1>
        <p className="text-[#999999] text-sm md:text-base font-light mt-3 max-w-md mx-auto">
          The route you requested does not exist or may have moved. Return to EcoSwap below.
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
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] transition-transform hover:scale-[1.02] cursor-pointer ${
                sec.tab === 'dashboard'
                  ? 'bg-gradient-to-r from-[#06B6D4] to-[#EC4899] text-white'
                  : 'bg-white/5 border border-white/10 text-white hover:border-white/30'
              }`}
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
