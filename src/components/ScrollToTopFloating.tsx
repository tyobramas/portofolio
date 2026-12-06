import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTopFloating() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 320);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <aside
      aria-label="Scroll to top"
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ease-out ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-5 scale-95 pointer-events-none'
      }`}
    >
      <button
        onClick={scrollToTop}
        title="Kembali ke atas (Scroll to top)"
        aria-label="Kembali ke atas"
        className="group relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#2C2E35] bg-[#141517]/95 backdrop-blur-md text-[#FAF8F4] shadow-[0_14px_30px_-8px_rgba(20,21,23,0.45)] hover:bg-[#064E3B] hover:border-[#065F46] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C37] focus-visible:ring-offset-2"
      >
        <ArrowUp
          size={18}
          strokeWidth={2.25}
          className="text-[#E5C98B] transition-transform duration-200 group-hover:-translate-y-0.5"
        />
      </button>
    </aside>
  );
}
