'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Github } from 'lucide-react';
import { fadeIn } from '@/lib/motion-variants';
import { cn } from '@/utils/cn';

export function Navbar() {
  const pathname = usePathname();

  return (
    <motion.header
      className="section-dark sticky top-0 z-40 border-b border-border-dark backdrop-blur-md"
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ backgroundColor: 'hsl(var(--surface-dark) / 0.92)' }}
    >
      <div className="mx-auto flex h-[4.25rem] max-w-page items-center justify-between px-4 sm:px-6 md:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <motion.span
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10 transition-all duration-300 group-hover:bg-white/15 group-hover:ring-white/20"
            whileHover={{ rotate: -3, scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
          >
            <Image src="/pathway-icon.svg" alt="" width={22} height={22} priority />
          </motion.span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-semibold tracking-tight text-[hsl(var(--text-on-dark))] transition-colors duration-300 group-hover:text-white">
              PathwayEngine
            </span>
            <span className="hidden text-[11px] text-[hsl(var(--text-on-dark-muted))] sm:block">
              by AcdyOn
            </span>
          </div>
        </Link>

        <motion.nav
          className="flex items-center gap-1 sm:gap-2"
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ delay: 0.15 }}
        >
          <Link
            href="/submissions"
            className={cn(
              'relative rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300',
              pathname === '/submissions'
                ? 'bg-white/10 text-[hsl(var(--text-on-dark))]'
                : 'text-[hsl(var(--text-on-dark-muted))] hover:bg-white/5 hover:text-[hsl(var(--text-on-dark))]',
            )}
          >
            Submissions
            {pathname === '/submissions' && (
              <motion.span
                layoutId="nav-indicator"
                className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-teal-400/80"
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              />
            )}
          </Link>
          <motion.a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-[hsl(var(--text-on-dark-muted))] transition-colors duration-300 hover:bg-white/5 hover:text-[hsl(var(--text-on-dark))]"
            aria-label="GitHub repository"
            whileHover={{ scale: 1.08, rotate: 6 }}
            whileTap={{ scale: 0.95 }}
          >
            <Github className="h-5 w-5" />
          </motion.a>
        </motion.nav>
      </div>
    </motion.header>
  );
}
