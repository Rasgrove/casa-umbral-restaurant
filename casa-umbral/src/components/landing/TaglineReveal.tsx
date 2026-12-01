'use client';

import { useEffect, useRef, useState } from 'react';

interface TaglineRevealProps {
  text?: string;
}

const DEFAULT_TAGLINE =
  'Cocina contemporánea boliviana que celebra lo nuestro con preparaciones que cruzan fronteras';

export function TaglineReveal({ text = DEFAULT_TAGLINE }: TaglineRevealProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const words = text.trim().split(/\s+/);
  const [activeCount, setActiveCount] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      const frame = requestAnimationFrame(() => {
        setReducedMotion(true);
        setActiveCount(words.length);
      });
      return () => cancelAnimationFrame(frame);
    }

    let rafId: number | null = null;
    let isInView = false;

    const updateProgress = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Inicia cuando el bloque entra al 82% de la ventana y completa al 30% superior
      const startLine = vh * 0.84;
      const endLine = vh * 0.28;
      const raw = (startLine - rect.top) / (startLine - endLine);
      const clamped = Math.max(0, Math.min(1, raw));
      const nextCount = Math.round(clamped * words.length);

      setActiveCount((prev) => (nextCount > prev ? nextCount : prev));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInView = entry.isIntersecting;
          if (isInView) {
            scheduleUpdate();
          }
        }
      },
      { threshold: 0, rootMargin: '120px 0px 120px 0px' }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    const onScroll = () => {
      if (isInView) {
        scheduleUpdate();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    // Evaluación inicial por si la sección ya está visible
    scheduleUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      aria-label="Manifiesto culinario"
      className="bg-paper-warm text-ink py-20 sm:py-24 lg:py-28 border-y border-ink/10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="caption-3 tabular-nums tracking-[0.2em] text-stone">
            02
          </span>
          <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
          <span className="caption-4 uppercase tracking-[0.18em] text-stone">
            Nuestra propuesta
          </span>
        </div>

        <p className="heading-2 max-w-[680px] text-balance leading-[1.12]">
          {words.map((word, index) => {
            const isActive = reducedMotion || index < activeCount;
            return (
              <span
                key={`${word}-${index}`}
                className={`inline-block mr-[0.26em] transition-colors duration-500 ease-[var(--ease-umbral)] ${
                  isActive ? 'text-ink' : 'text-stone'
                }`}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
