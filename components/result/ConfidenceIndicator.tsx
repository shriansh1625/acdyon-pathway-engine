'use client';

import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { ConfidenceIndicatorProps } from '@/types';

const SIZE = 112;
const STROKE_WIDTH = 7;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getColors(value: number, variant: 'light' | 'dark') {
  if (value < 0.5) {
    return {
      stroke: variant === 'dark' ? 'stroke-amber-300' : 'stroke-amber-500',
      text: variant === 'dark' ? 'text-amber-200' : 'text-amber-600',
      track: variant === 'dark' ? 'text-white/15' : 'text-stone-200',
    };
  }
  if (value <= 0.75) {
    return {
      stroke: variant === 'dark' ? 'stroke-teal-300' : 'stroke-teal-600',
      text: variant === 'dark' ? 'text-teal-100' : 'text-teal-700',
      track: variant === 'dark' ? 'text-white/15' : 'text-stone-200',
    };
  }
  return {
    stroke: variant === 'dark' ? 'stroke-emerald-300' : 'stroke-emerald-600',
    text: variant === 'dark' ? 'text-emerald-100' : 'text-emerald-700',
    track: variant === 'dark' ? 'text-white/15' : 'text-stone-200',
  };
}

export function ConfidenceIndicator({ value, variant = 'light' }: ConfidenceIndicatorProps) {
  const clamped = Math.min(1, Math.max(0, value));
  const percentage = Math.round(clamped * 100);
  const offset = CIRCUMFERENCE * (1 - clamped);
  const colors = getColors(clamped, variant);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="-rotate-90">
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            className={colors.track}
            stroke="currentColor"
          />
          <motion.circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className={colors.stroke}
            stroke="currentColor"
          />
        </svg>
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center',
            colors.text,
          )}
        >
          <span className="font-serif text-3xl font-semibold tabular-nums">{percentage}</span>
          <span className="text-[10px] uppercase tracking-wider opacity-70">percent</span>
        </div>
      </div>
      {variant === 'light' && (
        <span className="text-xs text-ink-muted">Match confidence</span>
      )}
    </div>
  );
}
