import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly tracks phone tilt via DeviceOrientationEvent (gamma/beta)
 * with a gentle idle sway fallback when no gyroscope is active.
 */
export function usePhoneTilt() {
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });
  const [needsPermission, setNeedsPermission] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const sensorLiveRef = useRef(false);

  useEffect(() => {
    const hasOrientation = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
    const isIOSPermission =
      hasOrientation && typeof window.DeviceOrientationEvent.requestPermission === 'function';

    if (isIOSPermission && !permissionGranted) {
      setNeedsPermission(true);
    }

    const handleOrientation = (e) => {
      if (e.gamma === null && e.beta === null) return;
      sensorLiveRef.current = true;
      // Normalize tilt: gamma (-35..35 deg) -> x (-1..1), beta (15..75 deg) -> y (-1..1)
      const nx = Math.max(-1, Math.min(1, (e.gamma || 0) / 30));
      const ny = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30));
      targetRef.current = { x: nx, y: ny };
    };

    if (hasOrientation && (!isIOSPermission || permissionGranted)) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }

    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      if (!sensorLiveRef.current) {
        // Gentle pendulum sway when gyroscope isn't firing
        targetRef.current = {
          x: Math.sin(elapsed * 1.15) * 0.28,
          y: Math.cos(elapsed * 0.85) * 0.16,
        };
      }
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.1;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.1;
      setTilt({
        x: currentRef.current.x,
        y: currentRef.current.y,
        active: sensorLiveRef.current,
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (hasOrientation) {
        window.removeEventListener('deviceorientation', handleOrientation, true);
      }
    };
  }, [permissionGranted]);

  const requestTiltPermission = async (e) => {
    e?.stopPropagation?.();
    if (
      typeof window !== 'undefined' &&
      window.DeviceOrientationEvent &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setPermissionGranted(true);
          setNeedsPermission(false);
        }
      } catch {
        // User denied or browser blocked
      }
    }
  };

  return { tilt, needsPermission, requestTiltPermission };
}

/**
 * Mobile-only hanging portrait card swinging on a thin cord from the top edge.
 */
export function HangingPortrait({ src, alt, label, theme = 'dark', tilt }) {
  const isDark = theme === 'dark';
  const angle = -tilt.x * 16; // Swing naturally with phone tilt
  const shiftX = tilt.x * 10;
  const shiftY = tilt.y * 6;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none md:hidden absolute top-0 right-5 z-20 flex flex-col items-center select-none"
      style={{
        transformOrigin: 'top center',
        transform: `translate3d(${shiftX}px, ${shiftY}px, 0) rotate(${angle}deg)`,
        willChange: 'transform',
      }}
    >
      {/* Top Pin / Hook */}
      <span
        className={`w-2.5 h-2.5 rounded-full shadow-sm mt-1 ${
          isDark ? 'bg-[#689bff] ring-2 ring-[#0c0c0e]' : 'bg-[#ff3b1f] ring-2 ring-[#f4f2ed]'
        }`}
      />
      {/* Hanging String */}
      <span className={`w-[1.5px] h-7 ${isDark ? 'bg-white/40' : 'bg-black/35'}`} />
      {/* Polaroid Photo Frame */}
      <div
        className={`w-[86px] p-1.5 pb-3 rounded-[10px] shadow-2xl border ${
          isDark
            ? 'bg-[#161820] border-white/25 shadow-[0_14px_30px_rgba(0,0,0,0.65)]'
            : 'bg-white border-black/20 shadow-[0_14px_26px_rgba(12,12,14,0.2)]'
        }`}
      >
        <div className="w-full h-[88px] rounded-[6px] overflow-hidden bg-black/10">
          <img src={src} alt={alt} className="w-full h-full object-cover object-top" />
        </div>
        <p
          className={`mt-1.5 text-center font-mono-tech text-[8px] tracking-[0.14em] uppercase ${
            isDark ? 'text-[#7aa6ff]' : 'text-[#ff3b1f]'
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

/**
 * Mobile-only floating Laptop (Programmer side) SVG reacting to phone tilt.
 */
export function FloatingLaptop({ tilt }) {
  const tx = tilt.x * -18;
  const ty = tilt.y * -14;
  const rot = tilt.x * 12 - 8;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none md:hidden absolute bottom-12 right-5 z-20 select-none"
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`,
        willChange: 'transform',
      }}
    >
      <div className="animate-mobile-float drop-shadow-[0_12px_24px_rgba(59,123,255,0.45)]">
        <svg width="78" height="58" viewBox="0 0 96 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Screen bezel */}
          <rect x="14" y="6" width="68" height="44" rx="5" fill="#131926" stroke="#689bff" strokeWidth="2" />
          {/* Screen content */}
          <rect x="19" y="11" width="58" height="34" rx="2.5" fill="#090d1a" />
          {/* Code lines */}
          <rect x="24" y="17" width="18" height="3" rx="1.5" fill="#3b7bff" />
          <rect x="24" y="23" width="32" height="2.5" rx="1.25" fill="#f4f2ed" opacity="0.7" />
          <rect x="28" y="29" width="26" height="2.5" rx="1.25" fill="#689bff" opacity="0.85" />
          <rect x="24" y="35" width="20" height="2.5" rx="1.25" fill="#f4f2ed" opacity="0.45" />
          {/* Blinking cursor dot */}
          <circle cx="48" cy="36.2" r="2" fill="#ff3b1f" />
          {/* Webcam dot */}
          <circle cx="48" cy="8.8" r="1.2" fill="#7aa6ff" />
          {/* Base / keyboard deck */}
          <path d="M6 52 H90 L84 62 Q82 65 78 65 H18 Q14 65 12 62 Z" fill="#1e2538" stroke="#689bff" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Trackpad notch */}
          <rect x="40" y="55" width="16" height="3" rx="1.5" fill="#689bff" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

/**
 * Mobile-only floating Camera (Konten Kreator side) SVG reacting to phone tilt.
 */
export function FloatingCamera({ tilt }) {
  const tx = tilt.x * 18;
  const ty = tilt.y * -14;
  const rot = tilt.x * -12 + 8;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none md:hidden absolute bottom-12 right-5 z-20 select-none"
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`,
        willChange: 'transform',
      }}
    >
      <div className="animate-mobile-float-delay drop-shadow-[0_12px_22px_rgba(255,59,31,0.35)]">
        <svg width="74" height="60" viewBox="0 0 92 74" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Top flash/viewfinder hump */}
          <path d="M30 16 L36 7 H56 L62 16 Z" fill="#0c0c0e" />
          {/* Shutter button */}
          <rect x="65" y="11" width="10" height="5" rx="2" fill="#ff3b1f" />
          {/* Main camera body */}
          <rect x="8" y="16" width="76" height="50" rx="10" fill="#0c0c0e" />
          {/* Subtle highlight strip */}
          <rect x="14" y="21" width="64" height="6" rx="3" fill="#232329" />
          {/* REC dot */}
          <circle cx="72" cy="28" r="3" fill="#ff3b1f" />
          {/* Outer lens ring */}
          <circle cx="46" cy="43" r="17" fill="#18181f" stroke="#f4f2ed" strokeWidth="2.5" />
          {/* Inner lens ring */}
          <circle cx="46" cy="43" r="11" fill="#0a0a0d" stroke="#ff3b1f" strokeWidth="1.8" />
          {/* Glass reflection */}
          <circle cx="42" cy="39" r="3.2" fill="#ffffff" opacity="0.65" />
          <circle cx="50" cy="47" r="1.6" fill="#689bff" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}
