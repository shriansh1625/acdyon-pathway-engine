'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { AdminStats } from '@/components/submissions/AdminStats';
import { EmptyState } from '@/components/submissions/EmptyState';
import { Pagination } from '@/components/submissions/Pagination';
import { SubmissionsSearch } from '@/components/submissions/SubmissionsSearch';
import { SubmissionsTable } from '@/components/submissions/SubmissionsTable';
import { AmbientBackground } from '@/components/shared/AmbientBackground';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { useSubmissions } from '@/hooks/useSubmissions';
import { fadeUp, scaleIn, staggerContainer, staggerItem, viewportOnce } from '@/lib/motion-variants';

export function SubmissionsPage() {
  const {
    submissions,
    stats,
    isLoading,
    isStatsLoading,
    error,
    page,
    totalPages,
    count,
    searchQuery,
    setPage,
    setSearchQuery,
    refetch,
  } = useSubmissions(1);

  useEffect(() => {
    if (error) {
      toast.error('Failed to load submissions', {
        action: {
          label: 'Retry',
          onClick: () => {
            void refetch();
          },
        },
      });
    }
  }, [error, refetch]);

  const showEmpty = !isLoading && !error && count === 0 && !searchQuery;

  return (
    <PageTransition>
      <div className="relative mx-auto max-w-page px-4 py-12 sm:px-6 md:px-8 md:py-16">
        <AmbientBackground />

        <motion.div
          className="relative mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <div>
            <motion.p className="section-label mb-3" variants={staggerItem}>
              Admin view
            </motion.p>
            <motion.h1
              className="display-heading text-3xl font-semibold md:text-4xl"
              variants={staggerItem}
            >
              Submissions
            </motion.h1>
            <motion.p className="mt-2 max-w-lg text-ink-muted" variants={staggerItem}>
              Name, email, career goal, and recommendation for every profile — no login required.
            </motion.p>
          </div>
          {error && (
            <motion.div variants={staggerItem}>
              <Button variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            </motion.div>
          )}
        </motion.div>

        <div className="relative mb-8 space-y-6">
          <AdminStats stats={stats} isLoading={isStatsLoading} />
          <SubmissionsSearch
            value={searchQuery}
            onSearch={setSearchQuery}
            isLoading={isLoading}
          />
        </div>

        {showEmpty ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={scaleIn}
          >
            <EmptyState />
          </motion.div>
        ) : (
          <motion.div
            className="relative space-y-6"
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={fadeUp}
          >
            {!isLoading && count === 0 && searchQuery ? (
              <div className="paper-card p-8 text-center">
                <p className="font-serif text-lg font-medium">No matches found</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Try a different name, email, or keyword from a career goal.
                </p>
              </div>
            ) : (
              <SubmissionsTable
                submissions={submissions}
                isLoading={isLoading}
                totalCount={count}
              />
            )}
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
