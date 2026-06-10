'use client';

import { useEffect, useState } from 'react';

interface AppFeatures {
  emailNotifications: boolean;
  isLoading: boolean;
}

export function useAppFeatures(): AppFeatures {
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/features')
      .then((res) => res.json())
      .then((data: { emailNotifications?: boolean }) => {
        if (!cancelled) {
          setEmailNotifications(Boolean(data.emailNotifications));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEmailNotifications(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { emailNotifications, isLoading };
}
