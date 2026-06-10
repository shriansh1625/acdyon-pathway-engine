'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-page flex-col items-center justify-center px-4 text-center">
      <p className="section-label mb-4">404</p>
      <h1 className="display-heading mb-3 text-5xl font-semibold md:text-6xl">Page not found</h1>
      <p className="mb-8 max-w-md text-ink-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Button asChild variant="outline" className="gap-2">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>
      </Button>
    </div>
  );
}
