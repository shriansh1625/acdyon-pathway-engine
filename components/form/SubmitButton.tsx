'use client';

import { motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  isLoading: boolean;
  disabled?: boolean;
}

export function SubmitButton({ isLoading, disabled }: SubmitButtonProps) {
  return (
    <motion.div
      whileHover={disabled || isLoading ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled || isLoading ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      <Button
        type="submit"
        disabled={disabled || isLoading}
        className="w-full md:w-auto md:min-w-[220px]"
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin" />
            Analyzing your profile with AI...
          </>
        ) : (
          <>
            <Sparkles />
            Get My Recommendation
          </>
        )}
      </Button>
    </motion.div>
  );
}
