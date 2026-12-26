import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, Code2, Clapperboard } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Reels3DShowcase from '../components/Reels3DShowcase';
import PaperPlanesLayer from '../components/PaperPlanesLayer';
import {
  usePhoneTilt,
  HangingPortrait,
  FloatingLaptop,
  FloatingCamera,
} from '../components/MobileTiltDecor';
import { PROFILE, TWO_SIDES, PORTRAITS, METRICS, MARQUEE_ITEMS, PROJECTS, CLIENTS } from '../data/portfolioData';

const PROJECTS_HEADER = 'Projek';

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

export default function HomePage() {
  const [hoveredSide, setHoveredSide] = useState(null); // 'left' | 'right' | null
  const [activePose, setActivePose] = useState(0);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [splitProgress, setSplitProgress] = useState(0);
  const heroStageRef = useRef(null);
  const manifestoRef = useRef(null);
  const { tilt, needsPermission, requestTiltPermission } = usePhoneTilt();

  useEffect(() => {
    let rafId;
    const update = () => {
      const el = heroStageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = el.offsetHeight - window.innerHeight;
        if (scrollable > 0) {
          setSplitProgress(clamp01(-rect.top / scrollable));
        } else {
          setSplitProgress(0);
        }
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // 0.00 -> 0.65: curtains slide apart to reveal the video behind
  // 0.65 -> 1.00: video stays fully revealed before scrolling to #manifesto
  const openT = clamp01(splitProgress / 0.65);
  const easedOpen = openT < 0.5 ? 2 * openT * openT : 1 - Math.pow(-2 * openT + 2, 2) / 2;
  const centerFade = clamp01(1 - splitProgress / 0.22);
  const isInteracting = splitProgress < 0.15;

  const jumpToWork = (targetId) => {
    document.getElementById(targetId === 'Video & Motion' ? 'reel' : 'work')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setSent(false);
    setSendError('');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('email', form.email.trim());
      formData.append('message', form.message.trim());
      formData.append('_subject', `Pesan Baru dari Portofolio ${PROFILE.brandName} — ${form.name.trim()}`);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');
      formData.append('_replyto', form.email.trim());
      formData.append('_honey', '');

      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      const rawMsg = String(data.message || '');

      if (!res.ok || data.success === 'false' || data.success === false) {
        if (rawMsg.toLowerCase().includes('activation')) {
          throw new Error(
            `Form perlu diaktifkan dulu. Cek inbox (atau Spam/Promosi) di ${PROFILE.email} lalu klik "Activate Form" dari FormSubmit.`
          );
        }
        throw new Error(
          rawMsg || 'Server email sedang sibuk. Silakan coba lagi sebentar atau kirim langsung via email.'
        );
      }

      setSent(true);
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setSent(false), 7000);
    } catch (err) {
      if (err.name === 'AbortError') {
        setSendError('Koneksi timeout. Silakan coba kirim ulang atau gunakan tombol email langsung.');
      } else {
        setSendError(
          err.message || 'Gagal mengirim pesan. Anda juga dapat langsung mengirim lewat aplikasi email.'
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-[#f4f2ed]">
      <Navbar />

      {/* 1. SPLIT DUAL-IDENTITY HERO WITH SCROLL CURTAIN REVEAL */}
      <section
        ref={heroStageRef}
        className="relative md:h-[300vh] bg-[#0c0c0e] border-b border-white/15"
      >
        <div className="relative md:sticky md:top-0 md:h-screen w-full overflow-hidden">
          {/* BACKGROUND VIDEO LAYER (Desktop: behind both curtains) */}
          <div className="hidden md:block absolute inset-0 pt-16 z-0 bg-[#0c0c0e]">
            <video
              src="/hero-reveal.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover transition-transform duration-100"
              style={{ transform: `scale(${1.08 - 0.08 * easedOpen})` }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-black/20"
              style={{ opacity: 1 - easedOpen * 0.7 }}
            />
            {/* Subtle bottom prompt once fully revealed */}
            <a
              href="#manifesto"
              style={{ opacity: clamp01((splitProgress - 0.55) / 0.25) }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0c0c0e]/75 backdrop-blur-md border border-white/25 text-[#f4f2ed] font-mono-tech text-[10px] tracking-[0.16em] uppercase hover:bg-[#ff3b1f] hover:border-[#ff3b1f] transition-colors"
            >
              <span>Scroll ke bawah</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* SPLIT CURTAINS LAYER */}
          <div
            className="relative z-10 w-full h-full pt-16 flex flex-col md:flex-row"
            style={{ pointerEvents: splitProgress > 0.45 ? 'none' : 'auto' }}
          >
            {/* LEFT SIDE: PROGRAMMER */}
            <div
              onMouseEnter={() => isInteracting && setHoveredSide('left')}
              onMouseLeave={() => setHoveredSide(null)}
              onClick={() => jumpToWork(TWO_SIDES.left.filterTarget)}
              style={{
                transform:
                  typeof window !== 'undefined' && window.innerWidth >= 768
                    ? `translate3d(-${easedOpen * 105}%, 0, 0)`
                    : undefined,
                willChange: 'transform',
              }}
              className={`relative bg-[#0c0c0e] bg-code-grid text-[#f4f2ed] flex flex-col justify-between p-7 sm:p-12 lg:p-16 cursor-pointer overflow-hidden transition-[flex] duration-700 ease-out min-h-[46vh] md:h-full border-b md:border-b-0 md:border-r border-white/15 ${
                isInteracting && hoveredSide === 'left'
                  ? 'md:flex-[1.35]'
                  : isInteracting && hoveredSide === 'right'
                  ? 'md:flex-[0.65]'
                  : 'md:flex-1'
              }`}
            >
              {/* Subtle cobalt ambient glow */}
              <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#3b7bff]/15 blur-[100px]" />

              {/* Mobile-only hanging portrait & floating laptop */}
              <HangingPortrait
                src={TWO_SIDES.left.portrait}
                alt="Urfan Programmer"
                label="SIDE A"
                theme="dark"
                tilt={tilt}
              />
              <FloatingLaptop tilt={tilt} />

              {/* iOS Safari motion permission button (mobile only) */}
              {needsPermission && (
                <button
                  type="button"
                  onClick={requestTiltPermission}
                  className="md:hidden relative z-30 self-start mb-3 px-3 py-1 rounded-full bg-[#3b7bff]/20 border border-[#689bff]/60 font-mono-tech text-[10px] tracking-wider uppercase text-[#b8d0ff]"
                >
                  Aktifkan Gerak HP
                </button>
              )}

              {/* Top Metadata */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.16em] text-[#7aa6ff] uppercase">
                  <Code2 className="w-3.5 h-3.5" />
                  {TWO_SIDES.left.codeTag}
                </span>
                <span className="font-mono-tech text-[11px] text-white/40">{TWO_SIDES.left.index}</span>
              </div>

              {/* Center Statement */}
              <div className="relative z-10 my-8 md:my-auto max-w-lg pr-20 sm:pr-0">
                <p className="font-mono-tech text-xs tracking-[0.22em] text-white/60 uppercase mb-3">
                  SISI KIRI — {TWO_SIDES.left.role}
                </p>
                <h1 className="font-display font-bold text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.98] tracking-tight">
                  Code that{' '}
                  <span className="font-serif-editorial italic font-normal text-[#689bff]">
                    {TWO_SIDES.left.italicWord}
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-white/65 mt-4 leading-relaxed max-w-md">
                  {TWO_SIDES.left.description}
                </p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {TWO_SIDES.left.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full border border-white/15 text-white/70 bg-white/[0.03]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
                <span className="font-mono-tech text-xs text-[#7aa6ff]">{TWO_SIDES.left.stat}</span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-white/80">
                  Lihat Web
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Archival faded portrait anchored bottom-right */}
              <img
                src={TWO_SIDES.left.portrait}
                alt="Urfan Programmer"
                className="pointer-events-none hidden sm:block absolute -right-10 bottom-0 h-[58%] lg:h-[68%] object-contain object-bottom opacity-20 grayscale contrast-125 mix-blend-lighten transition-opacity duration-500"
              />
            </div>

            {/* RIGHT SIDE: KONTEN KREATOR */}
            <div
              onMouseEnter={() => isInteracting && setHoveredSide('right')}
              onMouseLeave={() => setHoveredSide(null)}
              onClick={() => jumpToWork(TWO_SIDES.right.filterTarget)}
              style={{
                transform:
                  typeof window !== 'undefined' && window.innerWidth >= 768
                    ? `translate3d(${easedOpen * 105}%, 0, 0)`
                    : undefined,
                willChange: 'transform',
              }}
              className={`relative bg-[#f4f2ed] bg-creator-dots text-[#0c0c0e] flex flex-col justify-between p-7 sm:p-12 lg:p-16 cursor-pointer overflow-hidden transition-[flex] duration-700 ease-out min-h-[46vh] md:h-full ${
                isInteracting && hoveredSide === 'right'
                  ? 'md:flex-[1.35]'
                  : isInteracting && hoveredSide === 'left'
                  ? 'md:flex-[0.65]'
                  : 'md:flex-1'
              }`}
            >
              {/* Subtle vermilion ambient glow */}
              <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#ff3b1f]/15 blur-[100px]" />

              {/* Mobile-only hanging portrait & floating camera */}
              <HangingPortrait
                src={TWO_SIDES.right.portrait}
                alt="Urfan Konten Kreator"
                label="SIDE B"
                theme="light"
                tilt={tilt}
              />
              <FloatingCamera tilt={tilt} />

              {/* Top Metadata */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.16em] text-[#ff3b1f] uppercase">
                  <Clapperboard className="w-3.5 h-3.5" />
                  {TWO_SIDES.right.codeTag}
                </span>
                <span className="font-mono-tech text-[11px] text-black/40">{TWO_SIDES.right.index}</span>
              </div>

              {/* Center Statement */}
              <div className="relative z-10 my-8 md:my-auto max-w-lg md:ml-auto md:text-right pr-20 sm:pr-0">
                <p className="font-mono-tech text-xs tracking-[0.22em] text-black/55 uppercase mb-3">
                  SISI KANAN — {TWO_SIDES.right.role}
                </p>
                <h2 className="font-display font-bold text-[clamp(2.4rem,4.6vw,4.6rem)] leading-[0.98] tracking-tight">
                  Stories that{' '}
                  <span className="font-serif-editorial italic font-normal text-[#ff3b1f]">
                    {TWO_SIDES.right.italicWord}
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-black/65 mt-4 leading-relaxed max-w-md md:ml-auto">
                  {TWO_SIDES.right.description}
                </p>
                <div className="flex flex-wrap md:justify-end gap-2 mt-5">
                  {TWO_SIDES.right.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full border border-black/20 text-black/75 bg-white/60"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="relative z-10 flex items-center justify-between pt-4 border-t border-black/15">
                <span className="font-mono-tech text-xs text-[#d62811]">{TWO_SIDES.right.stat}</span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-black/80">
                  Lihat Konten
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Archival faded portrait anchored bottom-left */}
              <img
                src={TWO_SIDES.right.portrait}
                alt="Urfan Content Creator"
                className="pointer-events-none hidden sm:block absolute -left-8 bottom-0 h-[58%] lg:h-[68%] object-contain object-bottom opacity-20 grayscale contrast-125 mix-blend-multiply transition-opacity duration-500"
              />
            </div>
          </div>

          {/* CENTER AXIS BADGE (Desktop) */}
          <div
            className="pointer-events-none hidden md:flex flex-col items-center justify-center absolute left-1/2 top-1/2 z-30 gap-3"
            style={{
              opacity: centerFade,
              transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * centerFade})`,
            }}
          >
            <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-full overflow-hidden border-[3px] border-[#f4f2ed] shadow-[0_0_40px_rgba(0,0,0,0.65)] bg-[#0c0c0e]">
              <img
                src={hoveredSide === 'left' ? '/images/pose-3.jpg' : hoveredSide === 'right' ? '/images/pose-4.jpg' : '/images/pose-1.jpg'}
                alt="urfaanhu"
                className="w-full h-full object-cover object-top transition-all duration-300"
              />
            </div>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase px-3 py-1 rounded-full bg-[#0c0c0e] text-[#f4f2ed] border border-white/25 shadow-lg">
              2 SISI URFAANHU
            </span>
          </div>

          {/* Bottom-Center Scroll Prompt */}
          <a
            href="#manifesto"
            style={{ opacity: centerFade, pointerEvents: centerFade > 0.2 ? 'auto' : 'none' }}
            className="hidden md:inline-flex absolute bottom-5 left-1/2 -translate-x-1/2 z-30 items-center gap-2 px-4 py-1.5 rounded-full bg-[#0c0c0e]/90 border border-white/25 text-[#f4f2ed] font-mono-tech text-[10px] tracking-[0.16em] uppercase hover:bg-[#ff3b1f] hover:border-[#ff3b1f] transition-colors shadow-lg"
          >
            <span>Explore Both Sides</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>

          {/* MOBILE VIDEO (compact 16:9 landscape below stacked sides) */}
          <div className="md:hidden w-full bg-[#0c0c0e] p-4 border-t border-white/15">
            <div className="w-full aspect-video rounded-xl overflow-hidden border border-white/15">
              <video
                src="/hero-reveal.mp4"
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. MANIFESTO & IMPACT METRICS (Bose Fellows editorial statement style) */}
      <section
        id="manifesto"
        ref={manifestoRef}
        className="relative overflow-hidden py-24 sm:py-32 px-6 sm:px-10 bg-[#f4f2ed] text-[#0c0c0e] border-b border-black/10"
      >
        <PaperPlanesLayer sectionRef={manifestoRef} />
        <div className="relative z-10 max-w-[1280px] mx-auto">
          <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-black/50 mb-6">
            01 / REIMAGINING CODE &amp; CONTENT
          </p>
          <blockquote className="font-serif-editorial text-[clamp(2rem,4.5vw,4.2rem)] leading-[1.1] tracking-tight max-w-5xl">
            “Dua sisi yang saling menguatkan —{' '}
            <span className="italic text-[#1b4dff]">logika</span> untuk membangun sistem yang hidup, dan{' '}
            <span className="italic text-[#ff3b1f]">cerita</span> untuk membuat karya itu diingat.”
          </blockquote>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-14 pt-10 border-t border-black/15">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-black/50 mb-2">
                VISION
              </p>
              <p className="text-base sm:text-lg text-black/85 leading-relaxed">{PROFILE.vision}</p>
            </div>
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-black/50 mb-2">
                MISSION
              </p>
              <p className="text-base sm:text-lg text-black/85 leading-relaxed">{PROFILE.mission}</p>
            </div>
          </div>

          {/* 5 Architectural Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t border-l border-black/15 mt-16">
            {METRICS.map((m) => (
              <div key={m.label} className="p-6 sm:p-8 border-r border-b border-black/15 bg-white/40">
                <p className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#0c0c0e]">
                  {m.value}
                </p>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-black/60 mt-2">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 3D SCROLLING REELS ARCHIVE (inspired by INRA Awwwards 3D stack) */}
      <Reels3DShowcase />

      {/* 4. MARQUEE */}
      <section className="py-5 bg-[#ff3b1f] text-[#f4f2ed] overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <div key={idx} className="flex items-center gap-10 shrink-0">
              <span className="font-display font-bold text-xl sm:text-3xl tracking-[0.06em] uppercase">
                {text}
              </span>
              <span className="text-white/60 text-xl">✦</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. PROFILE & 6-POSE ARCHIVAL CONTACT SHEET */}
      <section id="about" className="py-24 px-6 sm:px-10 bg-[#0c0c0e] border-b border-white/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#7aa6ff]">
              03 / BEHIND THE SCREEN
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-tight">
              {PROFILE.subHeadline}
            </h2>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-2xl">
              Sebagai mahasiswa informatika, saya terbiasa memecahkan masalah teknis lewat kode. Di luar layar editor, saya menikmati proses bercerita melalui lensa kamera, desain grafis, dan perjalanan kuliner ke tempat-tempat baru.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {PROFILE.pillars.map((p) => (
                <span
                  key={p}
                  className="font-mono-tech text-[11px] uppercase tracking-wider px-4 py-2 rounded-full border border-white/20 text-white/85"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Compact 6-Pose Portrait Contact Sheet */}
          <div className="lg:col-span-5 max-w-[260px] sm:max-w-[320px] mx-auto w-full flex flex-col gap-2.5">
            <div className="group relative h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-white/20 bg-[#18181b]">
              <img
                src={PORTRAITS[activePose].src}
                alt={PORTRAITS[activePose].label}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#0c0c0e]/80 text-[#f4f2ed] border border-white/15 uppercase tracking-wider">
                {String(activePose + 1).padStart(2, '0')} / {PORTRAITS[activePose].label}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {PORTRAITS.map((p, idx) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={() => setActivePose(idx)}
                  className={`aspect-square rounded-lg overflow-hidden border transition cursor-pointer ${
                    activePose === idx
                      ? 'border-[#ff3b1f] ring-1 ring-[#ff3b1f]'
                      : 'border-white/15 opacity-55 hover:opacity-100'
                  }`}
                  title={p.label}
                >
                  <img src={p.src} alt={p.label} className="w-full h-full object-cover object-top" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. PROJEK */}
      <section id="work" className="py-24 px-6 sm:px-10 bg-[#f4f2ed] text-[#0c0c0e]">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-black/50">
                04 / SELECTED PROJECTS
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-5xl mt-2 tracking-tight">
                {PROJECTS_HEADER}
              </h2>
            </div>

            <a
              href="https://github.com/Urfaan1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider px-5 py-2.5 rounded-full bg-[#0c0c0e] text-[#f4f2ed] hover:bg-[#ff3b1f] transition-colors self-start md:self-auto"
            >
              <span>GitHub @Urfaan1</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {PROJECTS.map((project) => (
              <a
                key={project.slug}
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl overflow-hidden border border-black/15 bg-white hover:border-black transition flex flex-col"
              >
                <div
                  className={`relative h-52 sm:h-64 bg-gradient-to-br ${project.accent} overflow-hidden`}
                >
                  {project.image && (
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/25" />

                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white">
                      {project.side}
                    </span>
                    <span className="font-mono-tech text-[10px] px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white">
                      {project.year}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[#f4f2ed] text-[#0c0c0e] flex items-center justify-center shadow-lg group-hover:bg-[#ff3b1f] group-hover:text-white transition">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-xl sm:text-2xl text-[#0c0c0e] leading-snug mb-2 group-hover:text-[#1b4dff] transition-colors">
                      {project.title}
                    </p>
                    <p className="text-sm text-black/70 leading-relaxed">{project.summary}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {project.services.map((srv) => (
                        <span
                          key={srv}
                          className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[#f4f2ed] text-black/70 border border-black/10"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-wider text-black font-semibold inline-flex items-center gap-1 group-hover:text-[#ff3b1f] transition-colors">
                      {project.ctaLabel || 'Buka'}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TALENT & BRAND COLLABORATIONS */}
      <section id="clients" className="py-20 sm:py-24 px-6 sm:px-10 bg-[#f4f2ed] text-[#0c0c0e] border-t border-black/15">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ff3b1f]">
                TALENT &amp; FEATURED IN
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-5xl mt-2 tracking-tight leading-tight">
                Pernah jadi{' '}
                <span className="font-serif-editorial italic font-normal text-[#1b4dff]">
                  talent
                </span>{' '}
                di
              </h2>
            </div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-black/50">
              06 BRAND &amp; KOMUNITAS
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-black/15">
            {CLIENTS.map((c) => (
              <a
                key={c.name}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative border-r border-b border-black/15 p-7 sm:p-9 bg-white/45 hover:bg-[#0c0c0e] hover:text-[#f4f2ed] transition-colors duration-300 flex flex-col justify-between min-h-[148px] cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] tracking-[0.2em] text-black/40 group-hover:text-white/50 transition-colors">
                    {c.num}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-black/30 group-hover:text-[#ff3b1f] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <div className="mt-6">
                  <p className="font-display font-bold text-2xl sm:text-3xl tracking-tight leading-none">
                    {c.name}
                  </p>
                  <p className="font-mono-tech text-[11px] text-black/50 group-hover:text-[#7aa6ff] mt-2 transition-colors">
                    {c.handle}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT */}
      <section id="contact" className="py-20 pb-24 sm:py-24 px-6 sm:px-10 bg-[#0c0c0e] text-[#f4f2ed] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#ff3b1f]">
              05 / COLLABORATE
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl mt-3 leading-tight">
              Mari buat <span className="font-serif-editorial italic font-normal text-[#689bff]">web</span> &amp;{' '}
              <span className="font-serif-editorial italic font-normal text-[#ff3b1f]">konten</span> yang gacor.
            </h2>
            <p className="text-white/65 mt-4 leading-relaxed">
              Terbuka untuk proyek pengembangan aplikasi, desain grafis, maupun kolaborasi konten kreatif.
            </p>

            <button
              type="button"
              onClick={copyEmail}
              className="mt-8 inline-flex items-center gap-3 px-5 py-3 rounded-full border border-white/25 hover:border-[#f4f2ed] transition cursor-pointer"
            >
              <span className="font-mono-tech text-sm text-[#f4f2ed]">{PROFILE.email}</span>
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white/60" />}
            </button>
            {copied && <p className="font-mono-tech text-xs text-emerald-400 mt-2">Email disalin!</p>}
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-6 p-6 sm:p-9 rounded-3xl bg-white/[0.04] border border-white/15 space-y-4"
          >
            {/* Honeypot anti-spam */}
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />
            <div>
              <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/55 mb-1.5">
                Nama Anda
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama lengkap / Brand"
                className="w-full h-12 px-4 rounded-xl bg-[#0c0c0e] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3b7bff]"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/55 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@perusahaan.com"
                className="w-full h-12 px-4 rounded-xl bg-[#0c0c0e] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3b7bff]"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/55 mb-1.5">
                Pesan
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Ceritakan singkat kebutuhan web atau konten Anda..."
                className="w-full p-4 rounded-xl bg-[#0c0c0e] border border-white/15 text-sm text-white focus:outline-none focus:border-[#ff3b1f]"
              />
            </div>
            {sent && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 font-mono-tech text-xs text-emerald-300 leading-relaxed">
                ✓ Pesan berhasil dikirim ke {PROFILE.email}! Terima kasih sudah menghubungi {PROFILE.brandName}.
              </div>
            )}
            {sendError && (
              <div className="p-3.5 rounded-xl bg-[#ff3b1f]/15 border border-[#ff3b1f]/40 font-mono-tech text-xs text-[#ff9b8c] leading-relaxed space-y-2">
                <p>{sendError}</p>
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                    `Kolaborasi dengan ${form.name || 'Pengunjung'}`
                  )}&body=${encodeURIComponent(form.message)}`}
                  className="inline-block underline font-semibold text-white hover:text-[#f4f2ed]"
                >
                  Kirim lewat Gmail / Email langsung ↗
                </a>
              </div>
            )}
            <button
              type="submit"
              disabled={sending}
              className="w-full h-12 rounded-full bg-[#f4f2ed] text-[#0c0c0e] font-bold text-sm hover:bg-[#ff3b1f] hover:text-white transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {sending ? 'Mengirim Pesan...' : 'Kirim Pesan'}
            </button>
          </form>
        </div>
      </section>

      <Footer />

      {/* Floating Contact Avatar Button */}
      <a
        href="#contact"
        aria-label="Hubungi urfaanhu"
        title="Ngobrol bareng urfaanhu"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full overflow-hidden border-2 border-[#f4f2ed] shadow-xl hover:scale-110 transition-transform bg-[#0c0c0e]"
      >
        <img src="/images/pose-4.jpg" alt="Contact urfaanhu" className="w-full h-full object-cover object-top" />
        <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#0c0c0e]" />
      </a>
    </div>
  );
}
