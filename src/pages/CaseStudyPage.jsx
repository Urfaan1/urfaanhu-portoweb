import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PROJECTS } from '../data/portfolioData';

export default function CaseStudyPage() {
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.slug === slug) || PROJECTS[0];
  const otherProjects = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 2);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  return (
    <div className="min-h-screen bg-[#f4f2ed] text-[#0c0c0e]">
      <Navbar />

      <main className="pt-28 pb-20 px-6 sm:px-10 max-w-5xl mx-auto">
        <Link
          to="/#work"
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.14em] text-black/60 hover:text-black mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          KEMBALI KE KARYA
        </Link>

        <div className={`rounded-3xl bg-gradient-to-br ${project.accent} p-8 sm:p-12 mb-12 shadow-xl`}>
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-black/45 text-white uppercase">
              {project.side}
            </span>
            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-black/45 text-white">
              {project.client}
            </span>
            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-black/45 text-white">
              {project.year}
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-white leading-tight">
            {project.title}
          </h1>
          <p className="text-base sm:text-lg text-white/90 mt-4 max-w-2xl leading-relaxed">
            {project.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-12">
          {project.services.map((s) => (
            <span
              key={s}
              className="font-mono-tech text-[11px] px-3.5 py-1.5 rounded-full bg-white border border-black/15 text-black/80"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="p-7 rounded-2xl bg-white border border-black/15">
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-black/50 mb-3">
              01 / TANTANGAN
            </p>
            <p className="text-black/80 leading-relaxed text-sm sm:text-base">{project.challenge}</p>
          </div>
          <div className="p-7 rounded-2xl bg-white border border-black/15">
            <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-black/50 mb-3">
              02 / SOLUSI
            </p>
            <p className="text-black/80 leading-relaxed text-sm sm:text-base">{project.solution}</p>
          </div>
        </div>

        <div className="p-7 sm:p-9 rounded-2xl bg-[#0c0c0e] text-[#f4f2ed] mb-16">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#ff3b1f] mb-4">
            03 / HASIL &amp; DAMPAK
          </p>
          <ul className="space-y-3">
            {project.results.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-white/90">
                <CheckCircle2 className="w-5 h-5 text-[#689bff] shrink-0 mt-0.5" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-black/15 pt-12">
          <h2 className="font-display font-bold text-2xl mb-6">
            Proyek <span className="font-serif-editorial italic font-normal">Lainnya</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {otherProjects.map((p) => (
              <Link
                key={p.slug}
                to={`/work/${p.slug}`}
                className="group p-6 rounded-2xl bg-white border border-black/15 hover:border-black transition flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-black/50">
                    {p.side} • {p.client}
                  </p>
                  <p className="font-display font-bold text-lg mt-1">{p.title}</p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-black/50 group-hover:text-[#ff3b1f] shrink-0 transition" />
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
