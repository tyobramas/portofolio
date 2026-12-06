import { useEffect, useRef, useState, type ReactNode } from 'react';

export type RevealVariant = 'fade-up' | 'fade-scale' | 'fade-left' | 'fade-right';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  variant?: RevealVariant;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
}

const VARIANT_CLASS: Record<RevealVariant, string> = {
  'fade-up': 'reveal',
  'fade-scale': 'reveal reveal-scale',
  'fade-left': 'reveal reveal-left',
  'fade-right': 'reveal reveal-right',
};

export default function Reveal({
  children,
  delay = 0,
  variant = 'fade-up',
  as: Tag = 'div',
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Component = Tag as React.ElementType;

  return (
    <Component
      ref={ref}
      className={`${VARIANT_CLASS[variant]} ${shown ? 'is-visible' : ''} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Component>
  );
}
