'use client';

import { motion } from 'framer-motion';
import { RECOMMENDATION_LABELS, RECOMMENDATION_TYPES, type SubmissionsStatsResponse } from '@/types';
import { staggerContainer, staggerItem } from '@/lib/motion-variants';

interface AdminStatsProps {
  stats: SubmissionsStatsResponse | null;
  isLoading: boolean;
}

export function AdminStats({ stats, isLoading }: AdminStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={`stat-skeleton-${index}`}
            className="h-24 animate-pulse rounded-xl bg-stone-100"
          />
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <motion.div
      className="grid grid-cols-2 gap-3 md:grid-cols-5"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        variants={staggerItem}
        className="paper-card col-span-2 border-primary/20 bg-primary-muted/40 p-4 md:col-span-1"
      >
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">Total</p>
        <p className="font-serif text-3xl font-semibold text-foreground">{stats.total}</p>
      </motion.div>

      {RECOMMENDATION_TYPES.map((type) => (
        <motion.div key={type} variants={staggerItem} className="paper-card p-4">
          <p className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            {RECOMMENDATION_LABELS[type].split(' ')[0]}
          </p>
          <p className="font-serif text-2xl font-semibold">{stats.byRecommendation[type]}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
