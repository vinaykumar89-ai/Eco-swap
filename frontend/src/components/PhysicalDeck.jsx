import React, { useRef, useState } from 'react';

const PhysicalDeck = ({ cards = [], onCardAction }) => {
  const deckRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragState, setDragState] = useState({
    active: false,
    dx: 0,
    dy: 0,
    throwing: null,
  });
  const startRef = useRef({ x: 0, y: 0, pointerId: null });

  const total = cards.length;
  if (total === 0) return null;

  const advanceCard = (direction) => {
    setActiveIndex((prev) => {
      if (direction < 0) return (prev + 1) % total;
      return (prev - 1 + total) % total;
    });
  };

  const triggerThrow = (direction) => {
    if (dragState.throwing) return;
    const width = deckRef.current?.offsetWidth || 380;
    const targetX = direction * width * 1.15;
    setDragState({ active: false, dx: targetX, dy: -26, throwing: direction > 0 ? 'right' : 'left' });

    window.setTimeout(() => {
      advanceCard(direction > 0 ? 1 : -1);
      setDragState({ active: false, dx: 0, dy: 0, throwing: null });
    }, 220);
  };

  const handlePointerDown = (e) => {
    if (dragState.throwing) return;
    if (e.target.closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    setDragState({ active: true, dx: 0, dy: 0, throwing: null });
  };

  const handlePointerMove = (e) => {
    if (!dragState.active || startRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - startRef.current.x;
    const dy = (e.clientY - startRef.current.y) * 0.25;
    setDragState({ active: true, dx, dy, throwing: null });
  };

  const handlePointerUp = (e) => {
    if (!dragState.active || startRef.current.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
    const width = deckRef.current?.offsetWidth || 380;
    if (Math.abs(dragState.dx) > width * 0.1) {
      triggerThrow(dragState.dx > 0 ? 1 : -1);
    } else {
      setDragState({ active: false, dx: 0, dy: 0, throwing: null });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerThrow(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerThrow(-1);
    }
  };

  const visibleCount = Math.min(total, 4);
  const orderedStack = Array.from({ length: visibleCount }, (_, offset) => {
    const idx = (activeIndex + offset) % total;
    return { item: cards[idx], offset, idx };
  }).reverse();

  return (
    <div className="w-full max-w-[420px] mx-auto lg:mx-0 lg:ml-auto select-none">
      <div
        ref={deckRef}
        tabIndex={0}
        role="region"
        aria-label="Featured campus listings card deck"
        onKeyDown={handleKeyDown}
        className="relative aspect-square w-full outline-none focus-visible:ring-1 focus-visible:ring-[#E8913C] rounded-xl"
        style={{ touchAction: 'pan-y' }}
      >
        {orderedStack.map(({ item, offset, idx }) => {
          const isTop = offset === 0;
          const restX = offset * 8;
          const restY = offset * 10;
          const restScale = 1 - offset * 0.04;
          const restRot = offset === 0 ? 0 : offset % 2 === 1 ? 2.4 : -2.2;

          let transform = `translate3d(${restX}px, ${restY}px, 0) scale(${restScale}) rotate(${restRot}deg)`;
          let opacity = 1 - offset * 0.12;
          let transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease';

          if (isTop && dragState.active) {
            const rot = dragState.dx * 0.06;
            transform = `translate3d(${dragState.dx}px, ${dragState.dy}px, 0) scale(1.03) rotate(${rot}deg)`;
            transition = 'none';
          } else if (isTop && dragState.throwing) {
            const roll = dragState.throwing === 'right' ? 18 : -18;
            transform = `translate3d(${dragState.dx}px, ${dragState.dy}px, 0) scale(0.98) rotate(${roll}deg)`;
            opacity = 0;
            transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease';
          }

          return (
            <article
              key={`${item.id ?? idx}-${offset}`}
              onPointerDown={isTop ? handlePointerDown : undefined}
              onPointerMove={isTop ? handlePointerMove : undefined}
              onPointerUp={isTop ? handlePointerUp : undefined}
              onPointerCancel={isTop ? handlePointerUp : undefined}
              className="deck-card absolute inset-0 rounded-xl bg-[#101317] border border-[rgba(237,231,220,0.16)] p-6 sm:p-7 flex flex-col justify-between cursor-grab active:cursor-grabbing"
              style={{
                transform,
                opacity,
                transition,
                zIndex: visibleCount - offset,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#E8913C]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
                  {item.badge}
                </span>
                <span className="text-[10.5px] font-medium uppercase tracking-[0.13em] text-[#6C7378]">
                  {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>

              <div className="space-y-3 my-auto py-4">
                <h3 className="font-syne font-bold text-2xl sm:text-3xl tracking-[-0.02em] leading-tight text-[#EDE7DC] m-0">
                  {item.title}
                </h3>
                <p className="text-sm text-[#9EA5A8] leading-relaxed m-0">
                  {item.meta}
                </p>
              </div>

              <div className="pt-4 border-t border-[rgba(237,231,220,0.13)] flex items-end justify-between gap-4">
                <div>
                  <span className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6C7378]">
                    {item.ownerLabel || 'Verified Listing'}
                  </span>
                  <span className="font-syne font-bold text-2xl text-[#EDE7DC] tracking-[-0.02em]">
                    {item.value}
                  </span>
                </div>

                {onCardAction && (
                  <button
                    type="button"
                    onClick={() => onCardAction(item)}
                    className="px-4 py-2 rounded-full bg-[#EDE7DC] text-[#0A0C0E] text-[10.5px] font-semibold uppercase tracking-[0.14em] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {item.actionLabel || 'Inspect'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#6C7378] m-0">
          Drag card or use ← / → keys
        </p>

        <div className="flex items-center gap-2" role="tablist" aria-label="Deck position">
          {cards.map((card, i) => (
            <button
              key={card.id ?? i}
              type="button"
              aria-label={`Show card ${i + 1}`}
              onClick={() => setActiveIndex(i)}
              className="p-1 bg-transparent border-0 cursor-pointer"
            >
              <span
                className="block rounded-full transition-all"
                style={{
                  width: i === activeIndex ? '18px' : '6px',
                  height: '6px',
                  backgroundColor: i === activeIndex ? '#E8913C' : 'rgba(237, 231, 220, 0.24)',
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PhysicalDeck;
