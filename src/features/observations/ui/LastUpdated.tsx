import { useEffect, useState } from 'react';

type LastUpdatedProps = {
  loadedAt: string | null;
};

/**
 * "Updated N s ago". The ticking clock is local state of this tiny component, so every
 * second only this <span> re-renders, not the page with 5,000 records (state colocation).
 */
export function LastUpdated({ loadedAt }: LastUpdatedProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const secondsAgo = loadedAt ? Math.max(0, Math.round((now - Date.parse(loadedAt)) / 1000)) : 0;
  return <span>Updated {secondsAgo} s ago</span>;
}
