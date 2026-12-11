import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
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
      className="py-12 sm:py-16 lg:py-20 bg-[#F4F0E8]/70 border-t border-[#E6DFD2]"
    >
      <div className="shell max-w-6xl">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7 sm:mb-9">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
                Certifications
              </p>
              <h2 className="font-brand text-2xl sm:text-[36px] font-semibold text-[#161614] tracking-[-0.025em]">
                Courses &amp; credentials
              </h2>
            </div>
            <p className="text-[13px] text-[#6E6A61]">
              Click any certificate to view full details.
            </p>
          </div>
        </Reveal>

        {/* Balanced 6-column grid (2 wide top + 3 compact bottom = 0 orphan gaps) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {certificates.map((cert, idx) => {
            const isWide = certificates.length === 5 && idx < 2;
            const spanClass =
              certificates.length === 5
                ? idx < 2
                  ? 'md:col-span-1 lg:col-span-3'
                  : idx === 4
                  ? 'md:col-span-2 lg:col-span-2'
                  : 'md:col-span-1 lg:col-span-2'
                : 'md:col-span-1 lg:col-span-2';

            return (
              <Reveal key={cert.id} delay={(idx % 3) * 60} className={spanClass}>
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
                  style={{ cursor: 'zoom-in' }}
                  className={`h-full group rounded-2xl border border-[#E5DEC9] bg-white p-4 hover:border-[#BDB4A2] hover:shadow-[0_14px_32px_-20px_rgba(20,20,19,0.14)] transition-all flex ${
                    isWide ? 'flex-col sm:flex-row gap-4' : 'flex-col justify-between gap-3'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#065F46] focus-visible:ring-offset-2`}
                >
                  {cert.image && (
                    <div
                      className={`overflow-hidden rounded-xl border border-[#ECE6DA] bg-[#F5F2EA] shrink-0 ${
                        isWide
                          ? 'aspect-[16/11] sm:aspect-auto sm:w-[44%] sm:min-h-[145px]'
                          : 'aspect-[16/10] w-full'
                      }`}
                    >
                      <img
                        src={cert.image}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    </div>
                  )}

                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <p className="text-[11px] font-medium text-[#065F46] truncate">
                        {cert.issuer}
                        {cert.hours ? (
                          <span className="text-[#8A857A] font-normal"> · {cert.hours}</span>
                        ) : null}
                      </p>

                      <h3 className="font-sans text-[14.5px] font-bold text-[#161614] leading-snug mt-1 group-hover:text-[#065F46] transition-colors line-clamp-2">
                        {cert.title}
                      </h3>

                      {cert.description && (
                        <p className="text-[12px] text-[#5B5850] mt-1.5 line-clamp-2 leading-relaxed">
                          {cert.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#F0EBE1] flex items-center justify-between text-[11px] text-[#78746A]">
                      <span>{cert.issueDate}</span>
                      <span className="font-medium text-[#161614] group-hover:text-[#065F46] inline-flex items-center gap-0.5">
                        View <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Simple, Clean Certificate Lightbox */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <div
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 bg-[#161614]/60 backdrop-blur-sm animate-fadeIn"
          />

          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#E5DEC9] bg-[#FAF8F4] text-[#161614] shadow-2xl overflow-hidden animate-fadeIn">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E6DFD2]">
              <p className="text-xs font-medium text-[#065F46] truncate">
                {selectedCert.issuer}
                {selectedCert.hours ? (
                  <span className="text-[#78746A] font-normal"> · {selectedCert.hours}</span>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD7C8] bg-white text-[#353430] hover:bg-[#161614] hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {selectedCert.image && (
                <div className="rounded-xl border border-[#E5DEC9] bg-[#EFEAE0] overflow-hidden">
                  <img
                    src={selectedCert.image}
                    alt={selectedCert.title}
                    className="w-full max-h-[380px] object-contain mx-auto"
                  />
                </div>
              )}

              <div>
                <h3
                  id="cert-modal-title"
                  className="font-brand text-xl font-semibold text-[#161614]"
                >
                  {selectedCert.title}
                </h3>
                {selectedCert.description && (
                  <p className="text-[13px] text-[#524F48] leading-relaxed mt-1.5">
                    {selectedCert.description}
                  </p>
                )}
              </div>

              <div className="pt-3.5 border-t border-[#E6DFD2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A61]">
                  <span>Issued {selectedCert.issueDate}</span>
                  {selectedCert.credentialId && (
                    <button
                      type="button"
                      onClick={() => handleCopyCredential(selectedCert.credentialId!)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DFD7C8] bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-[#2E2D29] hover:border-[#161614] transition-colors cursor-pointer"
                    >
                      <span>{selectedCert.credentialId}</span>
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
