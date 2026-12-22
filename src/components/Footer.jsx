import { PROFILE } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0c0c0e] text-[#f4f2ed] py-12 px-6 sm:px-10 sm:pr-24">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display font-bold text-base tracking-[0.12em] uppercase">
            {PROFILE.brandName}
          </p>
          <p className="font-mono-tech text-[11px] text-white/50 mt-1">
            PROGRAMMER × CONTENT CREATOR — {PROFILE.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          {PROFILE.socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/60 hover:text-white transition"
            >
              {s.label}
            </a>
          ))}
        </div>

        <p className="font-mono-tech text-[11px] text-white/40">
          © {new Date().getFullYear()} {PROFILE.brandName}
        </p>
      </div>
    </footer>
  );
}
