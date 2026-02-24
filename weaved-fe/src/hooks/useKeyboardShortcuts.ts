'use client';

import { useEffect } from 'react';

interface ShortcutDefinition {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  handler: () => void;
}

export function useKeyboardShortcuts(shortcuts: ShortcutDefinition[]) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      for (const shortcut of shortcuts) {
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        if (!keyMatch) continue;

        // For meta/ctrl shortcuts, check both metaKey (Mac) and ctrlKey (Win/Linux)
        if (shortcut.metaKey || shortcut.ctrlKey) {
          if (!event.metaKey && !event.ctrlKey) continue;
        }

        if (shortcut.shiftKey && !event.shiftKey) continue;

        event.preventDefault();
        shortcut.handler();
        return;
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
