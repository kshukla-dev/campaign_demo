'use client';

import { useEffect, useState, useRef } from 'react';
import { animate } from 'framer-motion';

interface NumberCounterProps {
  from?: number;
  to: number;
  duration?: number;
  suffix?: string;
  as?: React.ElementType;
}

function format(value: number, to: number): string {
  const decimals = to % 1 !== 0 ? 1 : 0;
  const rounded = decimals ? Number(value.toFixed(1)) : Math.floor(value);
  return rounded.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/**
 * Renders the real value in the server HTML (so crawlers and no-JS readers see
 * "1,400+", never "0+"). Only a counter that starts below the fold is reset to
 * `from` after hydration and counts up when it scrolls into view; one already
 * on screen keeps its final value, so nothing flashes.
 */
export function NumberCounter({ from = 0, to, duration = 2, suffix = '', as: Component = 'span' }: NumberCounterProps) {
  const [value, setValue] = useState(() => format(to, to));
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = node.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
    if (reducedMotion || onScreen) return;

    setValue(format(from, to));
    let controls: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        controls = animate(from, to, {
          duration,
          ease: 'easeOut',
          onUpdate: (val) => setValue(format(val, to)),
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [from, to, duration]);

  return <Component ref={ref}>{value}{suffix}</Component>;
}
