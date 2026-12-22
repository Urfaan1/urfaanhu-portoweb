import { useEffect, useState } from 'react';

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Crisp origami paper plane SVG inspired by the uploaded reference sheet.
 * Uses subtle folded facets so it reads clearly on the #f4f2ed editorial background.
 */
function OrigamiPlane({ size = 56, tint = 'light', className = '' }) {
  const palette =
    tint === 'blue'
      ? { top: '#689bff', mid: '#3b7bff', dark: '#1e4fd6', stroke: '#173ca6' }
      : tint === 'red'
      ? { top: '#ff7059', mid: '#ff3b1f', dark: '#c7260f', stroke: '#9b1c0a' }
      : { top: '#ffffff', mid: '#dde3ec', dark: '#a9b4c4', stroke: '#0c0c0e' };

  return (
    <svg
      width={size}
      height={size * 0.62}
      viewBox="0 0 120 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Top main wing */}
      <polygon
        points="2,24 118,4 44,44"
        fill={palette.top}
        stroke={palette.stroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Inner shadowed fold */}
      <polygon
        points="44,44 118,4 58,56"
        fill={palette.dark}
        stroke={palette.stroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Rear keel fold */}
      <polygon
        points="44,44 58,56 46,72"
        fill={palette.mid}
        stroke={palette.stroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right wing */}
      <polygon
        points="58,56 118,4 94,64"
        fill={palette.mid}
        stroke={palette.stroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PLANES = [
  {
    id: 'plane-1',
    size: 68,
    tint: 'light',
    startX: -12,
    endX: 112,
    baseY: 16,
    ampY: -26,
    rotStart: -12,
    rotEnd: 4,
    start: 0.0,
    end: 0.92,
    flip: false,
    opacity: 0.92,
    trailColor: 'rgba(12,12,14,0.16)',
  },
  {
    id: 'plane-2',
    size: 54,
    tint: 'blue',
    startX: 112,
    endX: -14,
    baseY: 36,
    ampY: 22,
    rotStart: -8,
    rotEnd: 8,
    start: 0.08,
    end: 0.96,
    flip: true,
    opacity: 0.85,
    trailColor: 'rgba(59,123,255,0.28)',
  },
  {
    id: 'plane-3',
    size: 60,
    tint: 'red',
    startX: -14,
    endX: 114,
    baseY: 58,
    ampY: -34,
    rotStart: -18,
    rotEnd: -2,
    start: 0.14,
    end: 1.0,
    flip: false,
    opacity: 0.82,
    trailColor: 'rgba(255,59,31,0.25)',
  },
  {
    id: 'plane-4',
    size: 46,
    tint: 'light',
    startX: 110,
    endX: -10,
    baseY: 74,
    ampY: -18,
    rotStart: 10,
    rotEnd: -6,
    start: 0.22,
    end: 0.98,
    flip: true,
    opacity: 0.78,
    trailColor: 'rgba(12,12,14,0.14)',
  },
  {
    id: 'plane-5',
    size: 42,
    tint: 'blue',
    startX: -10,
    endX: 110,
    baseY: 86,
    ampY: 16,
    rotStart: 6,
    rotEnd: -10,
    start: 0.04,
    end: 0.85,
    flip: false,
    opacity: 0.7,
    trailColor: 'rgba(59,123,255,0.22)',
  },
];

export default function PaperPlanesLayer({ sectionRef }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId;
    const update = () => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        // 0 when section top enters bottom of viewport, 1 when section bottom leaves top
        const total = rect.height + vh;
        const passed = vh - rect.top;
        setProgress(clamp01(passed / total));
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [sectionRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
    >
      {/* Subtle dashed flight paths across the editorial paper */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        className="w-full h-full opacity-55"
      >
        <path
          d="M -60 150 Q 320 60, 620 140 T 1260 110"
          fill="none"
          stroke="rgba(12,12,14,0.10)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <path
          d="M 1260 270 Q 820 340, 480 230 T -60 290"
          fill="none"
          stroke="rgba(59,123,255,0.18)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <path
          d="M -60 440 Q 360 360, 740 430 T 1260 380"
          fill="none"
          stroke="rgba(255,59,31,0.16)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
      </svg>

      {/* Scroll-driven flying paper airplanes */}
      {PLANES.map((p) => {
        const localT = clamp01((progress - p.start) / (p.end - p.start));
        const xVw = lerp(p.startX, p.endX, localT);
        const arcOffset = Math.sin(localT * Math.PI) * p.ampY;
        const rot = lerp(p.rotStart, p.rotEnd, localT);
        const edgeFade =
          localT < 0.06
            ? localT / 0.06
            : localT > 0.94
            ? (1 - localT) / 0.06
            : 1;

        return (
          <div
            key={p.id}
            style={{
              left: `${xVw}%`,
              top: `${p.baseY}%`,
              opacity: p.opacity * edgeFade,
              transform: `translate3d(-50%, ${arcOffset}px, 0) scaleX(${p.flip ? -1 : 1}) rotate(${rot}deg)`,
              willChange: 'transform, left, opacity',
            }}
            className="absolute drop-shadow-[0_10px_18px_rgba(12,12,14,0.14)]"
          >
            {/* Tiny dashed wind trail behind plane */}
            <div
              style={{
                background: `linear-gradient(to left, ${p.trailColor}, transparent)`,
              }}
              className="hidden sm:block absolute right-full top-1/2 -translate-y-1/2 mr-1 w-16 h-[1.5px] rounded-full"
            />
            <OrigamiPlane size={p.size} tint={p.tint} />
          </div>
        );
      })}
    </div>
  );
}
