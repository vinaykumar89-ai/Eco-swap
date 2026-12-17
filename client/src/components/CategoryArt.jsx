import { useState } from 'react';
import { BookOpen, Cpu, FlaskConical, Package } from 'lucide-react';

export const CATEGORIES = [
  {
    name: 'Books',
    emoji: '📚',
    description: 'Textbooks, reference guides & semester notes',
    bgClass: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
  {
    name: 'Electronics',
    emoji: '💻',
    description: 'Calculators, cables, mice & study gadgets',
    bgClass: 'bg-teal-50',
    iconColor: 'text-teal-700',
  },
  {
    name: 'Lab Equipment',
    emoji: '🧪',
    description: 'Lab coats, goggles, kits & multimeters',
    bgClass: 'bg-lime-50',
    iconColor: 'text-lime-700',
  },
  {
    name: 'Bundles',
    emoji: '📦',
    description: 'Curated multi-item campus starter packs',
    bgClass: 'bg-green-50',
    iconColor: 'text-green-800',
  },
];

export function CategoryIcon({ category, className = 'h-6 w-6' }) {
  switch (category) {
    case 'Books':
      return <BookOpen className={className} />;
    case 'Electronics':
      return <Cpu className={className} />;
    case 'Lab Equipment':
      return <FlaskConical className={className} />;
    case 'Bundles':
    default:
      return <Package className={className} />;
  }
}

export function ListingMedia({ imageUrl, category, title, className = 'h-44' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const catMeta =
    CATEGORIES.find((c) => c.name === category) || CATEGORIES[0];

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative w-full overflow-hidden bg-emerald-50 ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-[#e8f5e9] via-[#d7f0d9] to-[#c8e6c9] ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/85 text-[#2e7d32] shadow-sm">
        <CategoryIcon category={category} className="h-7 w-7" />
      </div>
      <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-semibold text-[#1b5e20]">
        {catMeta.emoji} {category}
      </span>
    </div>
  );
}
