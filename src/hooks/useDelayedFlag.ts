import { useEffect, useState } from 'react';

// Returns false at first, then true once `delayMs` has passed.
// The timer starts when the component mounts and is cleared if it unmounts first.
export function useDelayedFlag(delayMs: number): boolean {
  const [isReached, setIsReached] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => setIsReached(true), delayMs);
    return () => clearTimeout(timeoutId);
  }, [delayMs]);

  return isReached;
}
