export type CvVariant = 'premium' | 'ats';

export const CV_FILES: Record<
  CvVariant,
  { href: string; filename: string; label: string; badge: string; description: string }
> = {
  premium: {
    href: '/bramastyo-kusumo-cv-premium.pdf',
    filename: 'bramastyo-kusumo-cv-premium.pdf',
    label: 'Premium Editorial CV',
    badge: 'PDF · 2p',
    description: 'Editorial layout · Best for founders & direct review',
  },
  ats: {
    href: '/bramastyo-kusumo-cv-ats.pdf',
    filename: 'bramastyo-kusumo-cv-ats.pdf',
    label: 'ATS-Friendly CV',
    badge: 'PDF · 2p',
    description: 'Clean single-column · Best for HR & ATS portals',
  },
};

export function downloadCvPdf(variant: CvVariant = 'premium'): void {
  const file = CV_FILES[variant];
  try {
    const link = document.createElement('a');
    link.href = file.href;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track download lazily so Firebase isn't pulled into the critical bundle
    import('../services/visitorTracker')
      .then(({ trackCvDownload }) => trackCvDownload(false, file.filename))
      .catch(() => {});
  } catch (err) {
    console.error('Failed to download CV PDF:', err);
    window.open(file.href, '_blank');
  }
}
