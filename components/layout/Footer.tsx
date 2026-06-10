'use client';

import { motion } from 'framer-motion';
import { fadeIn } from '@/lib/motion-variants';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <motion.footer
      className="section-dark mt-auto border-t border-border-dark"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeIn}
      style={{ backgroundColor: 'hsl(var(--surface-dark))' }}
    >
      <div className="mx-auto flex max-w-page flex-col items-center justify-between gap-3 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left md:px-8">
        <p className="font-serif text-sm text-[hsl(var(--text-on-dark))]">PathwayEngine</p>
        <p className="text-xs text-[hsl(var(--text-on-dark-muted))]">
          &copy; {year} &middot; Next.js, Supabase &amp; thoughtful recommendations
        </p>
      </div>
    </motion.footer>
  );
}
