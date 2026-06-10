'use client';

import { motion } from 'framer-motion';
import { Mail, RotateCcw, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfidenceIndicator } from '@/components/result/ConfidenceIndicator';
import { EmailDeliveryStatus } from '@/components/result/EmailDeliveryStatus';
import { PathwayVisualization } from '@/components/result/PathwayVisualization';
import { RecommendationBadge } from '@/components/result/RecommendationBadge';
import { easeOut, staggerContainer, staggerItem } from '@/lib/motion-variants';
import type { RecommendationCardProps } from '@/types';
import { RECOMMENDATION_LABELS } from '@/types';

export function RecommendationCard({
  result,
  formData,
  onReset,
  source,
  emailSent,
  emailConfigured,
  emailError,
}: RecommendationCardProps) {
  return (
    <motion.div
      id="recommendation-result"
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: easeOut }}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lift"
    >
      <div className="grid md:grid-cols-[1fr_280px]">
        <motion.div
          className="p-6 md:p-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="mb-5 flex flex-wrap items-center gap-2" variants={staggerItem}>
            <RecommendationBadge type={result.recommendation} size="lg" />
            {source === 'ai' && (
              <Badge
                variant="outline"
                className="gap-1 border-primary/25 bg-primary-muted text-primary"
              >
                <Sparkles className="h-3 w-3" />
                AI insight
              </Badge>
            )}
            {emailSent && (
              <Badge
                variant="outline"
                className="gap-1 border-teal-200 bg-teal-50 text-teal-800"
              >
                <Mail className="h-3 w-3" />
                Emailed to you
              </Badge>
            )}
          </motion.div>

          <motion.h3
            className="display-heading mb-4 text-2xl font-semibold md:text-3xl"
            variants={staggerItem}
          >
            {RECOMMENDATION_LABELS[result.recommendation]}
          </motion.h3>

          <motion.p
            className="text-base leading-[1.7] text-ink-muted md:text-[1.05rem]"
            variants={staggerItem}
          >
            {result.reasoning}
          </motion.p>

          {emailConfigured && (
            <motion.div className="mt-6" variants={staggerItem}>
              <EmailDeliveryStatus
                email={formData.email}
                sent={emailSent ?? false}
                error={emailError}
              />
            </motion.div>
          )}

          <motion.div className="mt-8 border-t border-border pt-6" variants={staggerItem}>
            <PathwayVisualization recommendation={result.recommendation} isVisible />
          </motion.div>
        </motion.div>

        <motion.div
          className="section-dark flex flex-col justify-between border-t border-border-dark p-6 md:border-l md:border-t-0 md:p-8"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
        >
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[hsl(var(--text-on-dark-muted))]">
              Match strength
            </p>
            <ConfidenceIndicator value={result.confidence} variant="dark" />
          </div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="mt-8"
          >
            <Button
              variant="outline"
              onClick={onReset}
              className="w-full border-white/20 bg-transparent text-[hsl(var(--text-on-dark))] transition-colors duration-300 hover:border-white/35 hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Try another profile
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
