'use client';

import { motion } from 'framer-motion';
import { RECOMMENDATION_LABELS, type RecommendationType } from '@/types';

interface PathwayVisualizationProps {
  recommendation: RecommendationType;
  isVisible: boolean;
}

const endNodeColors: Record<RecommendationType, string> = {
  certification: '#0369A1',
  dba: '#6D28D9',
  phd: '#0F766E',
  honorary_doctorate: '#B45309',
};

export function PathwayVisualization({ recommendation, isVisible }: PathwayVisualizationProps) {
  const endColor = endNodeColors[recommendation];
  const endLabel = RECOMMENDATION_LABELS[recommendation];

  if (!isVisible) {
    return null;
  }

  return (
    <div className="w-full rounded-xl bg-stone-50/80 px-2 py-3 ring-1 ring-stone-200/80" style={{ height: 120 }}>
      <svg viewBox="0 0 400 120" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A8A29E" />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>

        <motion.circle
          cx="40"
          cy="50"
          r="10"
          fill="#F5F5F4"
          stroke="#78716C"
          strokeWidth="2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
        <text x="40" y="82" textAnchor="middle" fill="#57534E" fontSize="10" fontFamily="system-ui">
          You
        </text>

        <motion.path
          d="M 55 50 C 120 20, 200 80, 320 50"
          fill="none"
          stroke="url(#pathGradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease: 'easeInOut' }}
        />

        <motion.circle
          cx="360"
          cy="50"
          r="14"
          fill={endColor}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 1.2, type: 'spring', stiffness: 220 }}
        />

        <text x="360" y="82" textAnchor="middle" fill={endColor} fontSize="9" fontFamily="system-ui">
          {endLabel.length > 24 ? `${endLabel.slice(0, 22)}…` : endLabel}
        </text>
      </svg>
    </div>
  );
}
