import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Maximize2,
  ShieldCheck,
  X,
} from 'lucide-react';
import Reveal from '../Reveal';
import type { Certificate } from '../../types';
import { getCompactThumbUrl } from '../../utils/imageThumb';

interface VibeCoderCertificatesVaultProps {
  certificates: Certificate[];
}

export default function VibeCoderCertificatesVault({
  certificates,
}: VibeCoderCertificatesVaultProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxCert, setLightboxCert] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Subtle 3D tilt + holographic foil reflection coordinates on active physical diploma
  const [foilPos, setFoilPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  useEffect(() => {
    if (!lightboxCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxCert(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxCert]);

  if (!certificates || certificates.length === 0) return null;

  const total = certificates.length;
  const safeIdx = ((activeIdx % total) + total) % total;
  const activeCert = certificates[safeIdx];

  const handleCopyCredential = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handlePrev = () => setActiveIdx((i) => (i - 1 + total) % total);
  const handleNext = () => setActiveIdx((i) => (i + 1) % total);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100;
    const y = ((e.clientY - r.top) / Math.max(r.height, 1)) * 100;
    setFoilPos({ x, y, active: true });
  };

  const handleCardPointerLeave = () => {
    setFoilPos((prev) => ({ ...prev, active: false }));
  };

  // Compute calm matte lift (no aggressive 3D trading-card tilt)
  const tiltX = 0;
  const tiltY = 0;

  return (
    <section
      id="certificates"
      className="py-14 sm:py-16 lg:py-20 bg-[#F4F0E8]/75 border-t border-[#E6DFD2] overflow-hidden"
    >
      <div className="shell max-w-6xl">
        {/* Clean Editorial Header */}
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#065F46] font-semibold">
                Certifications · Credential Vault
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl font-semibold text-[#161614] tracking-[-0.025em]">
                Courses &amp; verified credentials.
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#DFD8CA] bg-white px-3.5 py-1.5 font-mono text-[11px] text-[#5B5850]">
              <ShieldCheck size={13} className="text-[#065F46]" />
              <span>{total} official credentials · Click to inspect</span>
            </div>
          </div>
        </Reveal>

        {/* Main 2-Column Interactive Tactile 3D Deck + Verification Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT (7 cols): Interactive Physical Stacked Certificate Deck */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-full max-w-[540px] h-[310px] sm:h-[380px] flex items-center justify-center">
              {certificates.map((cert, idx) => {
                // Circular offset from front card (0 = active front, 1..n-1 = stacked behind)
                const offset = (idx - safeIdx + total) % total;
                const isFront = offset === 0;
                const visibleDepth = Math.min(offset, 3);

                // Smooth physical fanned stack geometry
                const translateX = isFront ? 0 : visibleDepth * 18;
                const translateY = isFront ? 0 : visibleDepth * 9;
                const rotateDeg = isFront ? 0 : visibleDepth * 1.9;
                const scale = isFront ? 1 : Math.max(0.84, 1 - visibleDepth * 0.048);
                const zIndex = total - offset;
                const opacity = isFront ? 1 : offset > 3 ? 0 : Math.max(0.5, 1 - visibleDepth * 0.16);

                const frontTransform = `perspective(1100px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(1)`;
                const stackTransform = `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale.toFixed(3)})`;

                return (
                  <div
                    key={cert.id}
                    role="button"
                    tabIndex={isFront ? 0 : -1}
                    onClick={() => {
                      if (isFront) setLightboxCert(cert);
                      else setActiveIdx(idx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isFront) setLightboxCert(cert);
                        else setActiveIdx(idx);
                      }
                    }}
                    onPointerMove={isFront ? handleCardPointerMove : undefined}
                    onPointerLeave={isFront ? handleCardPointerLeave : undefined}
                    style={{
                      zIndex,
                      opacity,
                      transform: isFront ? frontTransform : stackTransform,
                      transition:
                        isFront && foilPos.active
                          ? 'transform 90ms ease-out, opacity 350ms ease'
                          : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease',
                      cursor: isFront ? 'zoom-in' : 'pointer',
                    }}
                    className={`absolute w-[90%] sm:w-[88%] rounded-[20px] border bg-white p-2.5 sm:p-3.5 will-change-transform select-none ${
                      isFront
                        ? 'border-[#CFC7B7] shadow-[0_28px_60px_-20px_rgba(20,20,19,0.32),0_2px_0_#E6DFD2]'
                        : 'border-[#DDD6C6] shadow-[0_14px_30px_-16px_rgba(20,20,19,0.22)] hover:border-[#065F46]/40'
                    }`}
                  >
                    {/* Inner Archival Mat Frame */}
                    <div className="relative rounded-[13px] border border-[#E8E1D4] bg-[#F7F4EC] overflow-hidden aspect-[16/11]">
                      {cert.image ? (
                        <img
                          src={getCompactThumbUrl(cert.image) || cert.image}
                          srcSet={
                            getCompactThumbUrl(cert.image) && getCompactThumbUrl(cert.image) !== cert.image
                              ? `${getCompactThumbUrl(cert.image)} 400w, ${cert.image} 960w`
                              : undefined
                          }
                          sizes="(max-width: 1024px) 90vw, 520px"
                          alt={cert.title}
                          width={520}
                          height={358}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="h-full w-full object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#9A9488]">
                          <Award size={36} />
                        </div>
                      )}

                      {/* Restrained Warm Matte Paper Sheen on Hover (Zero Holographic Rainbow) */}
                      {isFront && (
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            opacity: foilPos.active ? 1 : 0,
                            background: `radial-gradient(circle 240px at ${foilPos.x}% ${foilPos.y}%, rgba(255,255,255,0.22), rgba(247,243,232,0.06) 50%, rgba(255,255,255,0) 75%)`,
                          }}
                          aria-hidden="true"
                        />
                      )}

                      {/* Subtle Diagonal Glass Reflection */}
                      {isFront && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(125deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.12) 82%, rgba(255,255,255,0) 100%)',
                          }}
                          aria-hidden="true"
                        />
                      )}

                      {/* Verified Foil Seal Chip */}
                      {isFront && (
                        <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#E8E5D5]/30 bg-[#063D2B]/90 backdrop-blur-md px-2.5 py-1 font-mono text-[9.5px] font-semibold text-[#F7F3E8] shadow-md">
                          <Award size={11} />
                          <span>{cert.hours || 'Verified'}</span>
                        </div>
                      )}
                    </div>

                    {/* Subtle Document Bottom Caption Strip */}
                    <div className="mt-2.5 px-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#161614] truncate">
                        {cert.issuer}
                      </span>
                      <span className="font-mono text-[10px] text-[#615E56] shrink-0">
                        {cert.issueDate}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Direct Deck Controls Below Stage */}
            <div className="mt-5 flex items-center justify-between w-full max-w-[480px] px-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous certificate"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8D0C1] bg-white text-[#161614] hover:border-[#065F46] hover:text-[#065F46] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-mono text-xs text-[#5B5850] px-1.5 tabular">
                  {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next certificate"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8D0C1] bg-white text-[#161614] hover:border-[#065F46] hover:text-[#065F46] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLightboxCert(activeCert)}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#5B5850] hover:text-[#065F46] transition-colors cursor-pointer"
              >
                <Maximize2 size={12} />
                <span>Inspect fullscreen</span>
              </button>
            </div>
          </div>

          {/* RIGHT (5 cols): Crisp Verification Dossier + 5-Thumbnail Quick Selector */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[22px] border border-[#DDD6C6] bg-white p-5 sm:p-6 shadow-[0_20px_46px_-24px_rgba(20,20,19,0.16)] space-y-4">
              {/* Issuer & Date */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#065F46] truncate">
                  <ShieldCheck size={14} className="shrink-0" />
                  <span className="truncate">{activeCert.issuer}</span>
                </span>
                <span className="font-mono text-[10.5px] text-[#615E56] shrink-0">
                  {activeCert.issueDate}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h3 className="font-brand text-xl sm:text-[24px] font-semibold text-[#161614] leading-[1.2] tracking-[-0.02em]">
                  {activeCert.title}
                </h3>
                {activeCert.description && (
                  <p className="text-[13px] text-[#524F48] leading-relaxed">
                    {activeCert.description}
                  </p>
                )}
              </div>

              {/* Validated Skills */}
              {activeCert.skills && activeCert.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeCert.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#E6DFD2] bg-[#FAF8F4] px-2.5 py-0.5 font-mono text-[10.5px] text-[#4A4944]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* Credential ID Copy + Official Verify CTA */}
              <div className="pt-3.5 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-2.5">
                {activeCert.credentialId ? (
                  <button
                    type="button"
                    onClick={() => handleCopyCredential(activeCert.credentialId!)}
                    title="Copy Credential ID"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD7C8] bg-[#FAF8F4] px-2.5 py-1.5 font-mono text-[10.5px] text-[#2E2D29] hover:border-[#065F46] hover:text-[#065F46] transition-colors cursor-pointer max-w-[200px]"
                  >
                    <span className="truncate">{activeCert.credentialId}</span>
                    {copiedId ? (
                      <Check size={12} className="text-[#065F46] shrink-0" />
                    ) : (
                      <Copy size={11} className="text-[#8A857A] shrink-0" />
                    )}
                  </button>
                ) : (
                  <span className="font-mono text-[10.5px] text-[#615E56]">
                    Verified credential
                  </span>
                )}

                {activeCert.credentialUrl && (
                  <a
                    href={activeCert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#161614] px-4 py-2 text-xs font-medium text-[#FAF8F4] hover:bg-[#065F46] transition-colors shrink-0"
                  >
                    <span>Verify</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>

            {/* All-Certificates Thumbnail Quick Selector (0 Hidden Credentials) */}
            <div className="grid grid-cols-5 gap-2">
              {certificates.map((cert, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Select ${cert.title}`}
                    aria-pressed={isSelected}
                    className={`group relative rounded-xl border overflow-hidden aspect-[16/11] bg-white transition-transform cursor-pointer ${
                      isSelected
                        ? 'border-[#065F46] ring-2 ring-[#065F46]/30 -translate-y-0.5 shadow-md'
                        : 'border-[#DDD6C6] opacity-75 hover:opacity-100 hover:border-[#9E9686]'
                    }`}
                  >
                    {cert.image ? (
                      <img
                        src={getCompactThumbUrl(cert.image) || cert.image}
                        alt=""
                        width={120}
                        height={82}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#9A9488]">
                        <Award size={14} />
                      </div>
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1 right-1 rounded px-1 font-mono text-[8px] font-bold ${
                        isSelected
                          ? 'bg-[#065F46] text-[#FAF8F4]'
                          : 'bg-black/60 text-white/90'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen High-Resolution Certificate Lightbox */}
      {lightboxCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <div
            onClick={() => setLightboxCert(null)}
            className="fixed inset-0 bg-[#161614]/70 backdrop-blur-sm animate-fadeIn"
          />

          <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-[#E5DEC9] bg-[#FAF8F4] text-[#161614] shadow-2xl overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E6DFD2]">
              <p className="text-xs font-semibold text-[#065F46] truncate">
                {lightboxCert.issuer}
                {lightboxCert.hours ? (
                  <span className="text-[#78746A] font-normal"> · {lightboxCert.hours}</span>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => setLightboxCert(null)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD7C8] bg-white text-[#353430] hover:bg-[#161614] hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[84vh] overflow-y-auto">
              {lightboxCert.image && (
                <div className="rounded-xl border border-[#E5DEC9] bg-[#EFEAE0] overflow-hidden">
                  <img
                    src={lightboxCert.image}
                    alt={lightboxCert.title}
                    className="w-full max-h-[460px] object-contain mx-auto"
                  />
                </div>
              )}

              <div>
                <h3
                  id="cert-modal-title"
                  className="font-brand text-xl font-semibold text-[#161614]"
                >
                  {lightboxCert.title}
                </h3>
                {lightboxCert.description && (
                  <p className="text-[13px] text-[#524F48] leading-relaxed mt-1.5">
                    {lightboxCert.description}
                  </p>
                )}
              </div>

              <div className="pt-3.5 border-t border-[#E6DFD2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A61]">
                  <span>Issued {lightboxCert.issueDate}</span>
                  {lightboxCert.credentialId && (
                    <button
                      type="button"
                      onClick={() => handleCopyCredential(lightboxCert.credentialId!)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DFD7C8] bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-[#2E2D29] hover:border-[#161614] transition-colors cursor-pointer"
                    >
                      <span>{lightboxCert.credentialId}</span>
                      {copiedId ? (
                        <Check size={11} className="text-[#065F46]" />
                      ) : (
                        <Copy size={11} className="text-[#8A857A]" />
                      )}
                    </button>
                  )}
                </div>

                {lightboxCert.credentialUrl && (
                  <a
                    href={lightboxCert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#161614] px-4 py-2 text-xs font-medium text-[#FAF8F4] hover:bg-[#065F46] transition-colors"
                  >
                    <span>Verify credential</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
