'use client';

import { useCallback, useEffect, useState } from 'react';
import type { SubmissionRecord, SubmissionsApiResponse, SubmissionsStatsResponse } from '@/types';

interface UseSubmissionsReturn {
  submissions: SubmissionRecord[];
  stats: SubmissionsStatsResponse | null;
  isLoading: boolean;
  isStatsLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  count: number;
  searchQuery: string;
  setPage: (page: number) => void;
  setSearchQuery: (query: string) => void;
  refetch: () => Promise<void>;
}

export function useSubmissions(initialPage = 1): UseSubmissionsReturn {
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [stats, setStats] = useState<SubmissionsStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [searchQuery, setSearchQueryState] = useState('');

  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);

    try {
      const response = await fetch('/api/submissions/stats');
      const data = (await response.json()) as SubmissionsStatsResponse;

      if (response.ok) {
        setStats(data);
      }
    } catch {
      setStats(null);
    } finally {
      setIsStatsLoading(false);
    }
  }, []);

  const fetchSubmissions = useCallback(async (targetPage: number, query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '10',
      });

      if (query) {
        params.set('q', query);
      }

      const response = await fetch(`/api/submissions?${params.toString()}`);
      const data: SubmissionsApiResponse = await response.json();

      if (!response.ok) {
        setError('Failed to load submissions');
        return;
      }

      setSubmissions(data.data);
      setCount(data.count);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch {
      setError('Failed to load submissions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    void fetchSubmissions(page, searchQuery);
  }, [page, searchQuery, fetchSubmissions]);

  const setSearchQuery = useCallback((query: string) => {
    setPage(1);
    setSearchQueryState(query);
  }, []);

  const refetch = useCallback(async () => {
    await Promise.all([fetchSubmissions(page, searchQuery), fetchStats()]);
  }, [fetchSubmissions, fetchStats, page, searchQuery]);

  return {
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
  };
}
