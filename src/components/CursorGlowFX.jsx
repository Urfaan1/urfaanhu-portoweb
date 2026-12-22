import { useEffect, useRef } from 'react';

/**
 * Custom Adaptive Precision Cursor + Sharp Blade Trail + Click Burst + Screen Shake.
 * - Replaces the default desktop cursor with a geometric reticle + inner diamond.
 * - Automatically contrasts with dark (#0c0c0e) vs light (#f4f2ed) backgrounds.
 * - Expands and rotates smoothly when hovering clickable elements.
 */
function isPointOnDarkBg(x, y) {
  let el = document.elementFromPoint(x, y);
  while (el && el !== document.documentElement) {
    const bg = window.getComputedStyle(el).backgroundColor;
    const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      const r = Number(match[1]);
      const g = Number(match[2]);
      const b = Number(match[3]);
      const a = match[4] === undefined ? 1 : Number(match[4]);
      if (a > 0.25) {
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        return luminance < 140;
      }
    }
    el = el.parentElement;
  }
  return true;
}

function isInteractiveTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest('a, button, input, textarea, select, [role="button"], .cursor-pointer'));
}

export default function CursorGlowFX() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    document.body.classList.add('custom-cursor-active');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const trail = [];
    const bursts = [];
    const sparks = [];
    let rafId;
    let lastSampleTime = 0;
    let onDark = true;

    // Live cursor & smoothed reticle state
    let visible = false;
    let mx = width / 2;
    let my = height / 2;
    let rx = mx;
    let ry = my;
    let hover = false;
    let hoverScale = 1;
    let isDown = false;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMove = (e) => {
      visible = true;
      mx = e.clientX;
      my = e.clientY;
      hover = isInteractiveTarget(e.target);

      const now = performance.now();
      if (now - lastSampleTime > 45) {
        onDark = isPointOnDarkBg(mx, my);
        lastSampleTime = now;
      }

      trail.push({ x: mx, y: my, life: 1, onDark });
      if (trail.length > 26) trail.shift();
    };

    const handleLeave = () => {
      visible = false;
    };

    const triggerScreenShake = () => {
      document.body.classList.remove('screen-shake');
      void document.body.offsetWidth;
      document.body.classList.add('screen-shake');
      setTimeout(() => {
        document.body.classList.remove('screen-shake');
      }, 280);
    };

    const handleDown = (e) => {
      isDown = true;
      const dark = isPointOnDarkBg(e.clientX, e.clientY);
      const x = e.clientX;
      const y = e.clientY;

      bursts.push({ x, y, radius: 4, maxRadius: 72, life: 1, onDark: dark });
      bursts.push({ x, y, radius: 2, maxRadius: 40, life: 1, onDark: dark });

      const count = 14;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 3.5 + Math.random() * 5;
        sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          onDark: dark,
          colorPick: i % 2 === 0 ? 'primary' : 'accent',
        });
      }

      triggerScreenShake();
    };

    const handleUp = () => {
      isDown = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Decay trail points
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.055;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      // 1. Razor-sharp tapered light trail
      if (trail.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const t = i / trail.length;
          const alpha = Math.min(p0.life, p1.life) * t;
          if (alpha <= 0.01) continue;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineWidth = Math.max(0.5, t * 4.0);
          ctx.strokeStyle = p1.onDark
            ? `rgba(104, 155, 255, ${alpha * 0.65})`
            : `rgba(255, 59, 31, ${alpha * 0.55})`;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineWidth = Math.max(0.4, t * 1.8);
          ctx.strokeStyle = p1.onDark
            ? `rgba(255, 255, 255, ${alpha * 0.96})`
            : `rgba(12, 12, 14, ${alpha * 0.9})`;
          ctx.stroke();
        }
      }

      // 2. Crisp click shockwave rings
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= 0.055;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        const progress = 1 - b.life;
        b.radius = 4 + progress * b.maxRadius;

        ctx.strokeStyle = b.onDark
          ? `rgba(255, 255, 255, ${b.life * 0.95})`
          : `rgba(255, 59, 31, ${b.life * 0.95})`;
        ctx.lineWidth = Math.max(0.6, 2.2 * b.life);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Sharp needle sparks on click
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.91;
        s.vy *= 0.91;
        s.life -= 0.048;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.lineWidth = Math.max(0.8, 2 * s.life);
        ctx.strokeStyle = s.onDark
          ? s.colorPick === 'primary'
            ? `rgba(255, 255, 255, ${s.life})`
            : `rgba(104, 155, 255, ${s.life})`
          : s.colorPick === 'primary'
          ? `rgba(255, 59, 31, ${s.life})`
          : `rgba(12, 12, 14, ${s.life})`;
        ctx.stroke();
      }

      // 4. Custom adaptive geometric cursor (outer reticle + inner sharp diamond)
      if (visible) {
        rx += (mx - rx) * 0.22;
        ry += (my - ry) * 0.22;
        const targetScale = isDown ? 0.72 : hover ? 1.55 : 1;
        hoverScale += (targetScale - hoverScale) * 0.22;

        const reticleColor = onDark
          ? hover
            ? '#689bff'
            : 'rgba(255, 255, 255, 0.85)'
          : hover
          ? '#ff3b1f'
          : 'rgba(12, 12, 14, 0.82)';

        // Trailing outer diamond reticle with corner ticks
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(hover ? Math.PI / 4 : 0);
        const r = 13 * hoverScale;
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = hover ? 1.8 : 1.25;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        // Precision crosshair ticks
        const tick = 4;
        ctx.beginPath();
        ctx.moveTo(-r - tick, 0);
        ctx.lineTo(-r + 2, 0);
        ctx.moveTo(r - 2, 0);
        ctx.lineTo(r + tick, 0);
        ctx.moveTo(0, -r - tick);
        ctx.lineTo(0, -r + 2);
        ctx.moveTo(0, r - 2);
        ctx.lineTo(0, r + tick);
        ctx.stroke();
        ctx.restore();

        // Crisp inner diamond directly at pointer coordinates
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(Math.PI / 4);
        const d = isDown ? 4.2 : hover ? 6.2 : 5;
        ctx.fillStyle = onDark ? '#ffffff' : '#0c0c0e';
        ctx.fillRect(-d / 2, -d / 2, d, d);
        ctx.strokeStyle = onDark ? '#3b7bff' : '#ff3b1f';
        ctx.lineWidth = 1;
        ctx.strokeRect(-d / 2, -d / 2, d, d);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.body.classList.remove('custom-cursor-active', 'screen-shake');
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
}
