'use client';

import { Mail } from 'lucide-react';

interface EmailDeliveryNoticeProps {
  email?: string;
}

export function EmailDeliveryNotice({ email }: EmailDeliveryNoticeProps) {
  return (
    <div className="flex gap-3 rounded-xl border border-teal-200/80 bg-teal-50/80 px-4 py-3.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
        <Mail className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-teal-900">Email delivery enabled</p>
        <p className="mt-0.5 text-sm leading-relaxed text-teal-800/90">
          {email ? (
            <>
              We&apos;ll email your recommendation to{' '}
              <span className="font-medium text-teal-900">{email}</span> after you submit.
            </>
          ) : (
            <>
              We&apos;ll email your recommendation to the address above after you submit.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
