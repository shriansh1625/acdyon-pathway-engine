import { SkeletonTable } from '@/components/shared/SkeletonTable';
import { Skeleton } from '@/components/ui/skeleton';

export default function SubmissionsLoading() {
  return (
    <div className="mx-auto max-w-page space-y-6 px-4 py-16 sm:px-6 md:px-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72" />
      </div>
      <SkeletonTable rows={8} columns={5} />
    </div>
  );
}
