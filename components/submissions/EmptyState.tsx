'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { staggerContainer, staggerItem } from '@/lib/motion-variants';

export function EmptyState() {
  return (
    <motion.div
      className="paper-card flex flex-col items-center px-6 py-16 text-center md:py-20"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-ink-muted"
        variants={staggerItem}
        whileHover={{ scale: 1.05, rotate: -3 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      >
        <Inbox className="h-7 w-7" strokeWidth={1.5} />
      </motion.div>
      <motion.h2
        className="font-serif text-xl font-semibold md:text-2xl"
        variants={staggerItem}
      >
        No submissions yet
      </motion.h2>
      <motion.p
        className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted"
        variants={staggerItem}
      >
        When someone completes the pathway form, their recommendation will appear here.
      </motion.p>
      <motion.div variants={staggerItem} className="mt-8">
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
          <Button asChild className="gap-2">
            <Link href="/">
              Start a profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
