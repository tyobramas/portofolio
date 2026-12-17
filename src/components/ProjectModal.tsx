import { useEffect, useState, useRef, useCallback } from 'react';
import {
  X,
  CheckCircle2,
  Cpu,
  TrendingUp,
  Layers,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import type { Project } from '../types';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  variant?: 'dark' | 'light';
}

export default function ProjectModal({ project, onClose, variant = 'dark' }: ProjectModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const isLight = variant === 'light';

  const images =
    project?.images && project.images.length > 0
      ? project.images
      : project?.image
      ? [project.image]
      : [];

  useEffect(() => {
    setCurrentSlide(0);
  }, [project?.id]);

  const goToPrev = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goToNext = useCallback(() => {
    if (images.length <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
    };

    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, goToPrev, goToNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diffX) > 40) {
      if (diffX > 0) goToNext();
      else goToPrev();
    }
    touchStartX.current = null;
  };

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 backdrop-blur-md transition-opacity duration-300 animate-fadeIn ${
          isLight ? 'bg-[#141517]/60' : 'bg-black/85'
        }`}
      />

      {/* Modal Card Window */}
      <div
        className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[26px] transition-all z-10 ${
          isLight
            ? 'border border-[#E5DEC9] bg-[#FAF8F4] text-[#141413] shadow-[0_36px_90px_-24px_rgba(20,21,23,0.45)]'
            : 'border border-gold-500/40 bg-[#0E1017] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(229,169,60,0.15)] custom-scrollbar'
        }`}
      >
        {/* Top Accent Hairline */}
        <div
          className={`sticky top-0 left-0 right-0 h-[2px] z-30 ${
            isLight
              ? 'bg-gradient-to-r from-transparent via-[#C59B50] to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#F5C869] to-transparent'
          }`}
        />

        {/* Header Bar */}
        <div
          className={`sticky top-0 z-20 flex items-center justify-between px-6 py-4 backdrop-blur-md border-b ${
            isLight
              ? 'border-[#E6DFD2] bg-[#FAF8F4]/95'
              : 'border-[#232736] bg-[#0E1017]/95'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
                isLight
                  ? 'border border-[#DFD5C0] bg-white text-[#065F46]'
                  : 'border border-gold-500/30 bg-gold-500/10 text-gold-accent'
              }`}
            >
              {project.category}
            </span>
            <span className={`text-xs font-medium ${isLight ? 'text-[#5B5850]' : 'text-ink-400'}`}>
              {project.status === 'live'
                ? '● In Production'
                : project.status === 'private'
                ? 'Private Enterprise'
                : project.status === 'wip'
                ? 'In Development'
                : project.status === 'completed'
                ? 'Completed Project'
                : 'Case Study'}
            </span>
            {(project.yearLabel ?? project.year) && (
              <span
                className={`text-xs font-mono border-l pl-2.5 ${
                  isLight ? 'text-[#7D786E] border-[#DFD7C8]' : 'text-ink-500 border-[#262A38]'
                }`}
              >
                {project.yearLabel ?? project.year}
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer ${
              isLight
                ? 'border-[#DFD7C8] bg-white text-[#353430] hover:border-[#141413] hover:bg-[#141517] hover:text-white'
                : 'border-[#232736] bg-[#141722] text-ink-300 hover:border-gold-500 hover:text-white hover:scale-105'
            }`}
          >
            <X size={17} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Project Title & Summary */}
          <div>
            <h2
              id="modal-title"
              className={`font-sans text-2xl sm:text-3xl font-bold tracking-[-0.025em] ${
                isLight ? 'text-[#141413]' : 'text-white'
              }`}
            >
              {project.title}
            </h2>
            <p
              className={`mt-2.5 text-sm sm:text-[15px] leading-relaxed ${
                isLight ? 'text-[#4A4944]' : 'text-ink-300'
              }`}
            >
              {project.longDescription || project.description}
            </p>
          </div>

          {/* Project Preview Image / Carousel */}
          {images.length > 0 && (
            <div className="space-y-3">
              <div
                className={`relative overflow-hidden rounded-2xl border group select-none aspect-video max-h-[380px] flex items-center justify-center ${
                  isLight
                    ? 'border-[#E2DACB] bg-[#EFEAE0]'
                    : 'border-[#232736] bg-[#08090D]'
                }`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <img
                  key={currentSlide}
                  src={images[currentSlide]}
                  alt={`${project.title} screenshot ${currentSlide + 1}`}
                  className="w-full h-full object-contain sm:object-cover object-top transition-opacity duration-300 animate-fadeIn"
                  loading="eager"
                />

                <div
                  className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent pointer-events-none ${
                    isLight ? 'from-[#141517]/40' : 'from-[#0E1017]/80'
                  }`}
                />

                {images.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPrev();
                    }}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#141517]/75 text-white backdrop-blur-md shadow-lg transition-all hover:bg-[#141517] hover:scale-105 active:scale-95 cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <ChevronLeft size={20} />
                  </button>
                )}

                {images.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToNext();
                    }}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#141517]/75 text-white backdrop-blur-md shadow-lg transition-all hover:bg-[#141517] hover:scale-105 active:scale-95 cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <ChevronRight size={20} />
                  </button>
                )}

                {images.length > 1 && (
                  <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141517]/80 px-2.5 py-1 text-[11px] font-mono font-semibold text-white backdrop-blur-md shadow-md">
                    <ImageIcon size={12} className="text-[#E5C98B]" />
                    <span>
                      {currentSlide + 1} / {images.length}
                    </span>
                  </div>
                )}

                {project.imageCaptions && project.imageCaptions[currentSlide] && (
                  <div className="absolute bottom-3 left-3 right-3 z-10 rounded-xl border border-white/15 bg-[#141517]/85 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-md shadow-md line-clamp-1">
                    <span className="text-[#E5C98B] font-semibold mr-1.5">
                      Slide {currentSlide + 1}:
                    </span>
                    {project.imageCaptions[currentSlide]}
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`relative h-14 sm:h-16 aspect-video shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                          idx === currentSlide
                            ? isLight
                              ? 'border-[#065F46] ring-2 ring-[#065F46]/20 scale-[1.02]'
                              : 'border-gold-accent ring-2 ring-gold-500/30 scale-[1.02] shadow-[0_0_12px_rgba(229,169,60,0.35)]'
                            : isLight
                            ? 'border-[#E2DACB] opacity-60 hover:opacity-100'
                            : 'border-[#262A38] opacity-50 hover:opacity-100 hover:border-gold-500/50'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === currentSlide
                            ? isLight
                              ? 'w-6 bg-[#141517]'
                              : 'w-6 bg-gold-accent shadow-[0_0_8px_rgba(229,169,60,0.6)]'
                            : isLight
                            ? 'w-2 bg-[#CFC7B8] hover:bg-[#8A857A]'
                            : 'w-2 bg-white/20 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Measurable ROI & Impact Tiles */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="space-y-3">
              <div
                className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] ${
                  isLight ? 'text-[#A67C37]' : 'text-gold-light'
                }`}
              >
                <TrendingUp size={14} className={isLight ? 'text-[#065F46]' : 'text-gold-accent'} />
                <span>Measurable Impact &amp; Key Metrics</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {project.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 text-center transition-colors ${
                      isLight
                        ? 'border-[#E5DEC9] bg-white'
                        : 'border-gold-500/25 bg-[#141722] hover:border-gold-400/50'
                    }`}
                  >
                    <span
                      className={`block font-sans text-lg sm:text-xl font-bold ${
                        isLight ? 'text-[#141413]' : 'text-white'
                      }`}
                    >
                      {m.value}
                    </span>
                    <span
                      className={`mt-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        isLight ? 'text-[#6E6A61]' : 'text-gold-300'
                      }`}
                    >
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Impact Statement Highlight */}
          {project.impact && (
            <div
              className={`flex items-start gap-3.5 rounded-2xl border p-4 text-sm ${
                isLight
                  ? 'border-[#D5E6DF] bg-[#F2F8F5] text-[#242320]'
                  : 'border-[#2A2F40] bg-[#121520] text-ink-200'
              }`}
            >
              <CheckCircle2
                className={`h-5 w-5 shrink-0 mt-0.5 ${
                  isLight ? 'text-[#065F46]' : 'text-gold-accent'
                }`}
              />
              <div>
                <span className={`font-bold ${isLight ? 'text-[#141413]' : 'text-white'}`}>
                  {project.status === 'live' ? 'Production Result: ' : 'Project Impact: '}
                </span>
                <span>{project.impact}</span>
              </div>
            </div>
          )}

          {/* Architecture Highlights */}
          <div
            className={`space-y-3 rounded-2xl border p-5 ${
              isLight ? 'border-[#E5DEC9] bg-white' : 'border-[#232736] bg-[#12141C]'
            }`}
          >
            <div
              className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] ${
                isLight ? 'text-[#A67C37]' : 'text-gold-light'
              }`}
            >
              <Cpu size={14} className={isLight ? 'text-[#065F46]' : 'text-gold-accent'} />
              <span>Architecture Highlights</span>
            </div>
            <ul
              className={`space-y-2 text-xs sm:text-sm ${
                isLight ? 'text-[#5B5850]' : 'text-ink-300'
              }`}
            >
              {(project.architectureHighlights && project.architectureHighlights.length > 0
                ? project.architectureHighlights
                : [
                    {
                      title: 'Clean & Modular Architecture:',
                      detail:
                        'High separation of concerns with domain layers, dependency injection, and deterministic state management.',
                    },
                    {
                      title: 'Fault-Tolerant Reliability:',
                      detail:
                        'Resilient offline caching, token refresh mechanics, and sub-100ms response targets.',
                    },
                    {
                      title: 'Security & Scalability:',
                      detail:
                        'Role-based access controls, encrypted data handling, and automated CI/CD deployment pipelines.',
                    },
                  ]
              ).map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full shrink-0 mt-2 ${
                      isLight ? 'bg-[#A67C37]' : 'bg-gold-400'
                    }`}
                  />
                  <span>
                    <strong className={isLight ? 'text-[#141413]' : 'text-ink-100'}>
                      {item.title.endsWith(':') ? item.title : `${item.title}:`}
                    </strong>{' '}
                    {item.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack Badges */}
          {project.techStack && (
            <div className="space-y-2.5">
              <div
                className={`flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] ${
                  isLight ? 'text-[#6E6A61]' : 'text-ink-300'
                }`}
              >
                <Layers size={14} className={isLight ? 'text-[#A67C37]' : 'text-gold-accent'} />
                <span>Technologies &amp; Frameworks</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className={`rounded-lg border px-3 py-1 font-mono text-[11px] font-medium ${
                      isLight
                        ? 'border-[#E4DDD0] bg-white text-[#2E2D29]'
                        : 'border-[#2A2F42] bg-[#161926] text-ink-200'
                    }`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t ${
              isLight ? 'border-[#E6DFD2]' : 'border-[#232736]'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs ${
                isLight ? 'text-[#6E6A61]' : 'text-ink-400'
              }`}
            >
              <ShieldCheck size={14} className={isLight ? 'text-[#065F46]' : 'text-gold-400'} />
              <span>
                {project.status === 'live'
                  ? 'Active Production Deployment'
                  : project.status === 'private'
                  ? 'Private Enterprise Case Study'
                  : project.status === 'wip'
                  ? 'Active Development Initiative'
                  : project.status === 'completed'
                  ? 'Completed Project Record'
                  : 'Architecture & Case Study Dossier'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {project.links?.live && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition-all ${
                    isLight
                      ? 'border-[#064E3B]/30 bg-[#064E3B]/10 text-[#064E3B] hover:bg-[#064E3B] hover:text-[#FAF8F4]'
                      : 'border-gold-400/40 bg-gold-400/10 text-gold-light hover:bg-gold-400 hover:text-canvas'
                  }`}
                >
                  <span>Visit Live Site</span>
                  <ExternalLink size={13} />
                </a>
              )}
              <button
                onClick={onClose}
                className={`rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition-all cursor-pointer ${
                  isLight
                    ? 'bg-[#141517] text-[#FAF8F4] hover:bg-[#064E3B]'
                    : 'btn-gold text-canvas shadow-gold-glow'
                }`}
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
