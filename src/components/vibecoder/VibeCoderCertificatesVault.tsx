import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Expand,
  X,
} from 'lucide-react';
import Reveal from '../Reveal';
import type { Certificate } from '../../types';

interface VibeCoderCertificatesVaultProps {
  certificates: Certificate[];
}

export default function VibeCoderCertificatesVault({
  certificates,
}: VibeCoderCertificatesVaultProps) {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedCert]);

  if (!certificates || certificates.length === 0) return null;

  const handleCopyCredential = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <section
      id="certificates"
      className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F4] border-t border-[#EAE4D8]"
    >
      <div className="shell max-w-6xl">
        {/* Header */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A67C37]">
                  07 / Verified Credentials
                </span>
                <span className="text-[#D4CCB9]" aria-hidden="true">·</span>
                <span className="font-mono text-[10px] text-[#7D786E] tabular">
                  {certificates.length} Accreditations
                </span>
              </div>
              <h2 className="font-sans text-2xl sm:text-4xl font-bold text-[#141413] tracking-[-0.03em]">
                Industry{' '}
                <span className="font-editorial italic font-normal text-[#065F46] text-[1.12em]">
                  Accreditations
                </span>
              </h2>
            </div>

            <p className="text-xs sm:text-[13px] text-[#5B5850] max-w-sm leading-relaxed">
              Click any accreditation plaque to inspect high-resolution credentials and verification records.
            </p>
          </div>
        </Reveal>

        {/* Symmetric 6-Column Museum Plaque Bento (Zero Orphan Gap for 5 items: 2 + 3) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {certificates.map((cert, idx) => {
            const isHeroPlaque = certificates.length === 5 && idx < 2;
            const spanClass =
              certificates.length === 5
                ? idx < 2
                  ? 'md:col-span-1 lg:col-span-3'
                  : idx === 4
                  ? 'md:col-span-2 lg:col-span-2'
                  : 'md:col-span-1 lg:col-span-2'
                : 'md:col-span-1 lg:col-span-2';

            return (
              <Reveal
                key={cert.id}
                delay={(idx % 3) * 70}
                variant="fade-scale"
                className={spanClass}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedCert(cert)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCert(cert);
                    }
                  }}
                  className={`h-full group rounded-[20px] border border-[#E5DEC9] bg-white p-3.5 sm:p-4 shadow-[0_2px_6px_rgba(20,20,19,0.03)] hover:border-[#C59B50]/80 hover:shadow-[0_20px_42px_-24px_rgba(20,20,19,0.16)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex ${
                    isHeroPlaque ? 'flex-col sm:flex-row gap-4' : 'flex-col justify-between gap-3'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] focus-visible:ring-offset-2`}
                >
                  {/* Thumbnail Plaque */}
                  {cert.image && (
                    <div
                      className={`relative overflow-hidden rounded-[13px] border border-[#ECE6DA] bg-[#F5F2EA] shrink-0 ${
                        isHeroPlaque
                          ? 'aspect-[16/11] sm:aspect-auto sm:w-[44%] sm:min-h-[155px]'
                          : 'aspect-[16/10] w-full'
                      }`}
                    >
                      <img
                        src={cert.image}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      />
                      <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-[#141517]/75 text-white opacity-0 group-hover:opacity-100 backdrop-blur-sm transition-opacity">
                        <Expand size={12} />
                      </span>
                    </div>
                  )}

                  {/* Content Details */}
                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#065F46] truncate">
                          {cert.issuer}
                        </span>
                        {cert.hours && (
                          <span className="font-mono text-[9.5px] font-medium text-[#6E6A61] bg-[#FAF8F4] border border-[#E6DFD2] px-2 py-0.5 rounded-full shrink-0">
                            {cert.hours}
                          </span>
                        )}
                      </div>

                      <h3 className="font-sans text-[14.5px] sm:text-[15px] font-bold text-[#141413] tracking-[-0.015em] leading-snug group-hover:text-[#065F46] transition-colors line-clamp-2">
                        {cert.title}
                      </h3>

                      {cert.description && (
                        <p className="text-[12px] text-[#5B5850] mt-1.5 line-clamp-2 leading-relaxed">
                          {cert.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#F0EBE1] flex items-center justify-between gap-2 font-mono text-[10px] text-[#78746A]">
                      <span className="truncate">{cert.issueDate}</span>
                      <span className="text-[#065F46] inline-flex items-center gap-1 font-semibold shrink-0">
                        <CheckCircle2 size={11} /> Verified
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Prestige Certificate Lightbox Inspector */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <div
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 bg-[#141517]/65 backdrop-blur-md animate-fadeIn"
          />

          <div className="relative z-10 w-full max-w-2xl rounded-[24px] border border-[#E5DEC9] bg-[#FAF8F4] text-[#141413] shadow-[0_36px_90px_-24px_rgba(20,21,23,0.5)] overflow-hidden animate-fadeIn">
            {/* Top Champagne Accent Hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C59B50] to-transparent" />

            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E6DFD2] bg-[#FAF8F4]">
              <div className="flex items-center gap-2 min-w-0">
                <Award size={15} className="text-[#A67C37] shrink-0" />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#065F46] truncate">
                  {selectedCert.issuer}
                </span>
                {selectedCert.hours && (
                  <span className="hidden sm:inline-block font-mono text-[10px] text-[#7D786E] border-l border-[#DFD7C8] pl-2">
                    {selectedCert.hours}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate preview"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD7C8] bg-white text-[#353430] hover:bg-[#141517] hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {selectedCert.image && (
                <div className="rounded-2xl border border-[#E2DACB] bg-[#EFEAE0] overflow-hidden">
                  <img
                    src={selectedCert.image}
                    alt={selectedCert.title}
                    className="w-full max-h-[380px] object-contain mx-auto"
                  />
                </div>
              )}

              <div className="space-y-2">
                <h3
                  id="cert-modal-title"
                  className="font-sans text-lg sm:text-xl font-bold text-[#141413] tracking-[-0.02em]"
                >
                  {selectedCert.title}
                </h3>
                {selectedCert.description && (
                  <p className="text-[13px] text-[#524F48] leading-relaxed">
                    {selectedCert.description}
                  </p>
                )}
              </div>

              {selectedCert.skills && selectedCert.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedCert.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#E4DDD0] bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#353430]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-3.5 border-t border-[#E6DFD2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#6E6A61]">
                  <span>Issued {selectedCert.issueDate}</span>
                  {selectedCert.credentialId && (
                    <button
                      type="button"
                      onClick={() => handleCopyCredential(selectedCert.credentialId!)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DFD7C8] bg-white px-2.5 py-0.5 text-[10px] text-[#2E2D29] hover:border-[#A67C37] transition-colors cursor-pointer"
                      title="Copy Credential ID"
                    >
                      <span>ID: {selectedCert.credentialId}</span>
                      {copiedId ? (
                        <Check size={11} className="text-emerald-600" />
                      ) : (
                        <Copy size={11} className="text-[#8A857A]" />
                      )}
                    </button>
                  )}
                </div>

                {selectedCert.credentialUrl && (
                  <a
                    href={selectedCert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141517] px-4 py-2 text-[11.5px] font-semibold text-[#FAF8F4] hover:bg-[#064E3B] transition-colors"
                  >
                    <span>Verify Official Record</span>
                    <ArrowUpRight size={13} className="text-[#D4AF6A]" />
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
