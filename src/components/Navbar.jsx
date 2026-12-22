import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const NAV_LINKS = [
  { label: '01 MANIFESTO', href: '/#manifesto' },
  { label: '02 PROFILE', href: '/#about' },
  { label: '03 WORK', href: '/#work' },
  { label: '04 CONTACT', href: '/#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const resolveHref = (href) => (pathname === '/' ? href.replace('/', '') : href);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-[#0c0c0e]/75 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Left: Dynamic geometric mark inspired by Bose Fellows */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-center gap-3 text-[#f4f2ed] select-none"
        >
          <span className="relative flex items-center justify-center w-8 h-8">
            <svg
              viewBox="0 0 32 32"
              className="w-8 h-8 animate-slow-spin text-[#f4f2ed]/90 group-hover:text-[#ff3b1f] transition-colors"
              fill="none"
            >
              <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <rect x="9" y="9" width="14" height="14" stroke="currentColor" strokeWidth="1.2" transform="rotate(45 16 16)" />
              <circle cx="16" cy="16" r="3" fill="#3b7bff" className="group-hover:fill-[#ff3b1f] transition-colors" />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-sm tracking-[0.12em] uppercase">
              {PROFILE.brandName}
            </span>
            <span className="font-mono-tech text-[9px] tracking-[0.18em] text-white/50 uppercase mt-0.5">
              DEV × CREATOR
            </span>
          </div>
        </Link>

        {/* Center/Right Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={resolveHref(item.href)}
              className="font-mono-tech text-[11px] tracking-[0.14em] text-white/70 hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
          <a
            href={resolveHref('/#contact')}
            className="font-mono-tech text-[11px] tracking-[0.12em] px-4 py-1.5 rounded-full border border-white/25 text-white hover:bg-[#f4f2ed] hover:text-[#0c0c0e] transition-colors"
          >
            COLLABORATE ↗
          </a>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-white hover:bg-white/10 rounded-lg cursor-pointer"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden bg-[#0c0c0e] border-t border-white/10 px-6 py-5 space-y-3">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={resolveHref(item.href)}
              onClick={() => setOpen(false)}
              className="block font-mono-tech text-xs tracking-[0.14em] text-white/80 hover:text-white py-1.5"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
