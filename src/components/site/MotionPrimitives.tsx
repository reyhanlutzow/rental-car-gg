import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SiteStat } from '../../types/cms';
import { formatAnimatedStatNumber, parseAnimatedStatValue } from '../../utils/cmsLogic';
import { STATS_BANNER_BG } from '../../utils/assets';
import { useLanguage } from '../../i18n/LanguageContext';

export function Reveal({
  children,
  className = '',
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function AnimatedCounter({ rawValue, active }: { rawValue: string; active: boolean }) {
  const parsed = parseAnimatedStatValue(rawValue);
  const [displayNum, setDisplayNum] = useState(parsed.number ?? 0);

  useEffect(() => {
    if (parsed.number === null) return;
    if (!active) {
      setDisplayNum(0);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayNum(parsed.number);
      return;
    }

    const target = parsed.number;
    const duration = 1200;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayNum(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, parsed.number]);

  if (parsed.number === null) {
    return (
      <span className="font-display font-bold text-2xl sm:text-3xl lg:text-[2rem] text-white tracking-tight">
        {rawValue}
      </span>
    );
  }

  return (
    <span className="inline-flex items-start font-display font-bold text-3xl sm:text-4xl lg:text-[2.6rem] leading-none text-white tracking-tight tabular-nums">
      {parsed.prefix && <span className="mr-0.5">{parsed.prefix}</span>}
      <span>{formatAnimatedStatNumber(displayNum, parsed)}</span>
      {parsed.suffix && (
        <span className="text-lg sm:text-xl font-bold text-[#D71920] ml-0.5 -mt-0.5">
          {parsed.suffix}
        </span>
      )}
    </span>
  );
}

/**
 * Sleek horizontal metric strip inspired by the reference card-ne.png banner,
 * featuring subtle automotive inspection photography, hairline vertical dividers,
 * animated counting numbers, and editable Admin CMS values.
 */
export function StatsBannerCard({
  stats,
  className = '',
}: {
  stats: SiteStat[];
  className?: string;
}) {
  const { trStatLabel } = useLanguage();
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!stats || stats.length === 0) return null;

  return (
    <div
      ref={ref}
      data-testid="stats-banner-card"
      className={`relative rounded-2xl overflow-hidden border border-white/15 bg-[#252525] shadow-lg ${className}`}
    >
      <img
        src={STATS_BANNER_BG}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1A1A1A]/90 via-[#252525]/82 to-[#1A1A1A]/92"
      />

      <div className="relative z-10 p-6 sm:p-8 lg:px-10 lg:py-9">
        <div
          className={`grid gap-y-6 sm:gap-y-7 ${
            stats.length <= 4
              ? 'grid-cols-2 lg:grid-cols-4'
              : stats.length === 5
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
          }`}
        >
          {stats.map((stat, idx) => (
            <div
              key={stat.id || idx}
              className={`flex flex-col justify-center px-3 sm:px-5 lg:px-6 ${
                idx > 0 ? 'lg:border-l lg:border-white/20' : ''
              }`}
            >
              <AnimatedCounter rawValue={stat.value} active={visible} />
              <p className="mt-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-neutral-300 leading-snug">
                {trStatLabel(stat.label)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
