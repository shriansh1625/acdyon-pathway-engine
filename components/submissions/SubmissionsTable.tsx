'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SubmissionMobileCard } from '@/components/submissions/SubmissionMobileCard';
import { SubmissionRow } from '@/components/submissions/SubmissionRow';
import { SkeletonTable } from '@/components/shared/SkeletonTable';
import { formatDate } from '@/utils/format-date';
import type { SubmissionRecord, SubmissionsTableProps } from '@/types';
import { QUALIFICATION_LABELS, RECOMMENDATION_LABELS } from '@/types';

interface SubmissionsTableWithCountProps extends SubmissionsTableProps {
  totalCount?: number;
}

export function SubmissionsTable({
  submissions,
  isLoading,
  totalCount,
}: SubmissionsTableWithCountProps) {
  const [selected, setSelected] = useState<SubmissionRecord | null>(null);

  if (isLoading) {
    return <SkeletonTable />;
  }

  return (
    <>
      <div className="paper-card overflow-hidden">
        <div className="border-b border-border bg-stone-50/60 px-4 py-4 md:px-6">
          <h2 className="font-serif text-lg font-semibold">
            All records{' '}
            <span className="font-sans text-sm font-normal text-ink-muted">
              ({totalCount ?? submissions.length})
            </span>
          </h2>
        </div>

        <div className="space-y-3 p-4 md:hidden">
          {submissions.map((submission) => (
            <SubmissionMobileCard
              key={submission.id}
              submission={submission}
              onExpand={setSelected}
            />
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Career Goal</TableHead>
                <TableHead>Recommendation</TableHead>
                <TableHead>Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission, index) => (
                <SubmissionRow
                  key={submission.id}
                  submission={submission}
                  index={index}
                  onExpand={setSelected}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.full_name}</DialogTitle>
                <DialogDescription>{selected.email}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-medium text-secondary">Qualification</p>
                  <p>{QUALIFICATION_LABELS[selected.highest_qualification]}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Experience</p>
                  <p>{selected.years_of_experience} years</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Profession</p>
                  <p>{selected.current_profession}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Career Goal</p>
                  <p>{selected.career_goal}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Recommendation</p>
                  <p>{RECOMMENDATION_LABELS[selected.recommendation]}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Reasoning</p>
                  <p className="leading-relaxed">{selected.recommendation_reasoning}</p>
                </div>
                <div>
                  <p className="font-medium text-secondary">Submitted</p>
                  <p className="font-mono text-xs">{formatDate(selected.created_at)}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
