'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Label } from '@/components/ui/label';
import type { FormFieldProps } from '@/types';

export function FormField({ label, name, error, required, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="text-ink-muted">
        {label}
        {required && <span className="ml-0.5 text-accent">*</span>}
      </Label>
      {children}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-sm text-destructive"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
