export function downloadCvPdf(): void {
  try {
    const link = document.createElement('a');
    link.href = '/bramastyo-kusumo-cv.pdf';
    link.download = 'bramastyo-kusumo-cv.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Track download lazily so Firebase isn't pulled into the critical bundle
    import('../services/visitorTracker')
      .then(({ trackCvDownload }) => trackCvDownload())
      .catch(() => {});
  } catch (err) {
    console.error('Failed to download CV PDF:', err);
    window.open('/bramastyo-kusumo-cv.pdf', '_blank');
  }
}
