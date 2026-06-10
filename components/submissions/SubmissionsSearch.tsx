'use client';

import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SubmissionsSearchProps {
  value: string;
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

export function SubmissionsSearch({ value, onSearch, isLoading }: SubmissionsSearchProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSearch(draft.trim());
  };

  const handleClear = () => {
    setDraft('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Search by name, email, or career goal…"
          className="pl-10"
          disabled={isLoading}
        />
      </div>
      <Button type="submit" variant="secondary" disabled={isLoading}>
        Search
      </Button>
      {value && (
        <Button type="button" variant="ghost" size="icon" onClick={handleClear} aria-label="Clear search">
          <X className="h-4 w-4" />
        </Button>
      )}
    </form>
  );
}
