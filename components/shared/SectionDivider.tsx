'use client';

import { motion } from 'framer-motion';
import { fadeUp, lineExpand, viewportOnce } from '@/lib/motion-variants';

interface SectionDividerProps {
  label: string;
}

export function SectionDivider({ label }: SectionDividerProps) {
  return (
    <motion.div
      className="mb-6 flex items-baseline gap-3"
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      variants={fadeUp}
    >
      <motion.span className="section-label" variants={fadeUp}>
        {label}
      </motion.span>
      <motion.span
        className="h-px flex-1 origin-left bg-border"
        variants={lineExpand}
      />
    </motion.div>
  );
}
