'use client';

import { useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/animations/useReducedMotion';
import { cn } from '@/lib/utils';

interface AnimatedStatProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

const formatStat = (n: number) =>
  n >= 1000 ? `${Math.round(n / 1000)}K` : `${Math.round(n)}`;

/**
 * Animated stat counter component
 * Renders the final value, then counts up to it when in view
 * Inspired by Groww's design patterns
 */
export function AnimatedStat({
  value,
  suffix = '',
  prefix = '',
  duration = 2,
  className,
}: AnimatedStatProps) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const { ref: inViewRef, inView } = useInView({ triggerOnce: true });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const element = numberRef.current;
    if (!inView || !element || prefersReducedMotion) return;

    const render = (n: number) => {
      element.textContent = `${prefix}${formatStat(n)}${suffix}`;
    };
    const counter = { current: 0 };
    render(0);
    const tween = gsap.to(counter, {
      current: value,
      duration,
      ease: 'power2.out',
      onUpdate: () => render(counter.current),
    });

    return () => {
      tween.kill();
      render(value);
    };
  }, [inView, value, suffix, prefix, duration, prefersReducedMotion]);

  return (
    <div ref={inViewRef} className={cn('text-4xl font-bold text-primary', className)}>
      <span ref={numberRef}>{`${prefix}${formatStat(value)}${suffix}`}</span>
    </div>
  );
}
