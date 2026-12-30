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
    <section className="card max-w-3xl mx-auto text-center py-14 px-6 space-y-6 mt-12">
      <div className="mx-auto w-16 h-16 rounded-3xl bg-[#e9edc9] border border-[#a3b18a] flex items-center justify-center text-[#01472e]">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <div>
        <span className="badge-condition giveaway-tag">404 • Not Found</span>
        <h1 className="font-anton text-5xl md:text-6xl uppercase tracking-tight text-[#01472e] mt-4 leading-none">
          Page Not Found on EcoSwap
        </h1>
        <p className="text-[#01472e]/75 text-sm md:text-base mt-3 max-w-md mx-auto">
          The route you requested does not exist or may have moved. Jump back to the EcoSwap exchange below.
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
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-[10px] font-bold uppercase tracking-[0.22em] transition-all cursor-pointer ${
                sec.tab === 'dashboard'
                  ? 'bg-[#01472e] text-[#fefae0] shadow-forest'
                  : 'bg-[#e9edc9] border border-[#a3b18a] text-[#01472e] hover:bg-[#01472e] hover:text-[#fefae0]'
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
