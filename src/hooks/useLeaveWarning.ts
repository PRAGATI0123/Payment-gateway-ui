import { useEffect } from 'react';

// While the calling component is on screen, the browser asks
// "Leave site?" if the user tries to close or refresh the page.
export function useLeaveWarning() {
  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);
}
