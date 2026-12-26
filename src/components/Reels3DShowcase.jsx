import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ArrowUpRight, Play } from 'lucide-react';
import { REELS_ARCHIVE } from '../data/portfolioData';

const FILTERS = ['Semua', 'Instagram', 'TikTok'];

export default function Reels3DShowcase() {
  const [filter, setFilter] = useState('Semua');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const wheelLockRef = useRef(0);
  const stageRef = useRef(null);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragMovedRef = useRef(false);
  const isPointerDownRef = useRef(false);

  const items = useMemo(
    () => (filter === 'Semua' ? REELS_ARCHIVE : REELS_ARCHIVE.filter((r) => r.platform === filter)),
    [filter]
  );

  // Reset activeIndex when filter changes
  useEffect(() => {
    setActiveIndex(0);
    setDragOffset(0);
  }, [filter]);

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const activeItem = items[safeIndex];

  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1));
  const goNext = () => setActiveIndex((i) => Math.min(items.length - 1, i + 1));

  // Smooth mouse wheel scrolling inside the 3D showcase
  const handleWheel = (e) => {
    const isAtTop = safeIndex === 0 && e.deltaY < 0;
    const isAtBottom = safeIndex === items.length - 1 && e.deltaY > 0;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 15) {
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLockRef.current < 320) return;
      wheelLockRef.current = now;
      if (e.deltaX > 15) goNext();
      else goPrev();
      return;
    }

    if (isAtTop || isAtBottom) return; // Let outer page scroll naturally

    e.preventDefault();
    const now = Date.now();
    if (now - wheelLockRef.current < 320) return;
    wheelLockRef.current = now;

    if (e.deltaY > 15) goNext();
    else if (e.deltaY < -15) goPrev();
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  });

  // Pointer/Touch Drag handlers for horizontal swipe left/right
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isPointerDownRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    if (!isPointerDownRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    const dy = e.clientY - dragStartYRef.current;

    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      dragMovedRef.current = true;
      setDragOffset(Math.max(-180, Math.min(180, dx)));
    }
  };

  const handlePointerEnd = () => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    setIsDragging(false);

    if (dragOffset < -45) {
      goNext();
    } else if (dragOffset > 45) {
      goPrev();
    }
    setDragOffset(0);
  };

  return (
    <section
      id="reel"
      ref={stageRef}
      className="relative py-20 sm:py-24 px-5 sm:px-10 bg-[#0c0c0e] text-[#f4f2ed] border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto relative">
        {/* Header + Category Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 relative z-20">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#ff3b1f]">
              02 / ARCHIVE REELS 3D
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">
              Archive Reel{' '}
              <span className="font-serif-editorial italic font-normal text-white/70">
                #{activeItem?.num || '01'}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => {
              const count =
                f === 'Semua'
                  ? REELS_ARCHIVE.length
                  : REELS_ARCHIVE.filter((r) => r.platform === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`font-mono-tech text-[11px] uppercase tracking-wider px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                    filter === f
                      ? 'bg-[#f4f2ed] text-[#0c0c0e]'
                      : 'border border-white/15 text-white/60 hover:text-white hover:border-white/40'
                  }`}
                >
                  {f} <span className="opacity-50 ml-0.5">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Giant Faded Background Number */}
        <div className="pointer-events-none select-none absolute left-0 top-1/2 -translate-y-1/2 font-display font-black text-[clamp(8rem,24vw,18rem)] leading-none text-white/[0.035] tracking-tighter z-0">
          {activeItem?.num || '01'}
        </div>

        {/* 3D Perspective Stage */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center min-h-[430px] sm:min-h-[480px]">
          {/* Left Side: Arrows + Vertical Article/Reel List */}
          <div className="lg:col-span-6 flex items-center gap-5 sm:gap-7">
            {/* Vertical Up/Down Arrows */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                disabled={safeIndex === 0}
                aria-label="Reel Sebelumnya"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-[#f4f2ed] hover:text-[#0c0c0e] transition cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <span className="font-mono-tech text-[10px] text-white/50">
                {String(safeIndex + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={safeIndex === items.length - 1}
                aria-label="Reel Berikutnya"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-[#f4f2ed] hover:text-[#0c0c0e] transition cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>

            {/* Active + Adjacent Titles */}
            <div className="flex-1 space-y-5 overflow-hidden">
              {items.map((item, idx) => {
                const offset = idx - safeIndex;
                if (Math.abs(offset) > 1) return null;
                const isActive = offset === 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        window.open(item.url, '_blank', 'noopener,noreferrer');
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    className={`block w-full text-left transition-all duration-500 cursor-pointer ${
                      isActive
                        ? 'opacity-100 translate-y-0 scale-100'
                        : 'opacity-30 hover:opacity-60 scale-[0.96]'
                    }`}
                  >
                    <p className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#ff3b1f] mb-1">
                      #{item.num} • {item.platform} • {item.account} • {item.date}
                    </p>
                    <h3
                      className={`font-display font-bold leading-[1.15] tracking-tight ${
                        isActive ? 'text-2xl sm:text-3xl text-[#f4f2ed]' : 'text-lg sm:text-xl text-white/70'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="font-mono-tech text-[11px] text-white/55 mt-1 truncate">
                      {item.subtitle}
                    </p>
                    {isActive && (
                      <span className="mt-3 inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#689bff] hover:underline">
                        Buka Link Reel
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Side: Swipeable 3D Receding Depth Cards Stack */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-end gap-5">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              className="relative h-[320px] sm:h-[380px] w-full flex items-center justify-center lg:justify-end select-none touch-pan-y cursor-grab active:cursor-grabbing"
              style={{ perspective: '1200px' }}
            >
              <div
                className="relative w-[220px] sm:w-[270px] h-[300px] sm:h-[360px]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {items.map((item, idx) => {
                  const diff = idx - safeIndex;
                  if (diff < -1 || diff > 4) return null;

                  const isPassed = diff < 0;
                  const liveShiftX = diff === 0 ? dragOffset : dragOffset * 0.25;
                  const liveRotY = diff === 0 ? dragOffset * 0.08 : 0;

                  const translateZ = isPassed ? 240 : -diff * 110;
                  const translateX = (isPassed ? -60 : diff * 38) + liveShiftX;
                  const translateY = isPassed ? 20 : -diff * 12;
                  const opacity = isPassed ? 0 : Math.max(0.18, 1 - diff * 0.22);
                  const rotateY = (isPassed ? 18 : -16) + liveRotY;
                  const zIndex = 20 - diff;

                  return (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      draggable={false}
                      onClick={(e) => {
                        if (dragMovedRef.current) {
                          e.preventDefault();
                          dragMovedRef.current = false;
                          return;
                        }
                        if (diff !== 0) {
                          e.preventDefault();
                          setActiveIndex(idx);
                        }
                      }}
                      style={{
                        transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg)`,
                        opacity,
                        zIndex,
                        transitionDuration: isDragging ? '0ms' : '650ms',
                      }}
                      className={`absolute inset-0 rounded-2xl overflow-hidden border shadow-2xl transition-all ease-out flex flex-col justify-between p-5 bg-gradient-to-br ${item.gradient} ${
                        diff === 0 ? 'border-white/50 shadow-[0_25px_70px_rgba(0,0,0,0.65)]' : 'border-white/20'
                      }`}
                    >
                      {/* Real Thumbnail Image */}
                      {item.thumbnail && (
                        <>
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            loading="lazy"
                            draggable={false}
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/45 pointer-events-none" />
                        </>
                      )}

                      {/* Top Badges */}
                      <div className="relative z-10 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white uppercase tracking-wider">
                          {item.platform}
                        </span>
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/90">
                          #{item.num}
                        </span>
                      </div>

                      {/* Center Play Trigger */}
                      <div className="relative z-10 flex items-center justify-center pointer-events-none">
                        <div className="w-14 h-14 rounded-full bg-black/35 backdrop-blur-md border border-white/50 flex items-center justify-center text-white shadow-lg">
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </div>
                      </div>

                      {/* Bottom Card Info */}
                      <div className="relative z-10 pointer-events-none">
                        <p className="font-mono-tech text-[10px] text-white/85 mb-1 truncate">
                          {item.account} • {item.date}
                        </p>
                        <p className="font-display font-bold text-sm leading-snug text-white line-clamp-2">
                          {item.title}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Horizontal Left/Right Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                disabled={safeIndex === 0}
                aria-label="Geser Kiri"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-[#f4f2ed] hover:text-[#0c0c0e] transition cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono-tech text-[11px] text-white/60 min-w-[64px] text-center">
                {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={safeIndex === items.length - 1}
                aria-label="Geser Kanan"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-[#f4f2ed] hover:text-[#0c0c0e] transition cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Subtle bottom helper hint */}
        <p className="mt-8 text-center lg:text-left font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/40">
          Geser kartu kiri/kanan, scroll, atau klik panah • Klik kartu depan untuk membuka link Reel
        </p>
      </div>
    </section>
  );
}
