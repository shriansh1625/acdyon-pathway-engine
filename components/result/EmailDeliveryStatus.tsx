'use client';

import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';

interface EmailDeliveryStatusProps {
  email: string;
  sent: boolean;
  error?: string;
}

export function EmailDeliveryStatus({ email, sent, error }: EmailDeliveryStatusProps) {
  if (sent) {
    return (
      <div className="flex gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
        <div>
          <p className="text-sm font-semibold text-teal-900">Recommendation emailed</p>
          <p className="mt-1 text-sm text-teal-800/90">
            A copy was sent to <span className="font-medium">{email}</span>. Check your inbox
            (and spam folder).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div>
        <p className="text-sm font-semibold text-amber-900">Email could not be delivered</p>
        <p className="mt-1 text-sm leading-relaxed text-amber-800/90">
          {error ??
            'Resend test mode only delivers to the email you used to sign up for Resend. Use that address in the form, or verify a custom domain for production.'}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700/90">
          <Mail className="h-3.5 w-3.5" />
          Attempted: {email}
        </p>
      </div>
    </div>
  );
}
