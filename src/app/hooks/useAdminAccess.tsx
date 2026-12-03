import { useEffect } from 'react';

interface UseAdminAccessProps {
  onAdminAccess: () => void;
  isAdminPage?: boolean;
}

export function useAdminAccess({ onAdminAccess, isAdminPage = false }: UseAdminAccessProps) {
  useEffect(() => {
    // Don't enable shortcut if already on admin page
    if (isAdminPage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+Alt+A to access admin panel
      if (event.ctrlKey && event.altKey && event.key === 'a') {
        event.preventDefault();
        onAdminAccess();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onAdminAccess, isAdminPage]);
}