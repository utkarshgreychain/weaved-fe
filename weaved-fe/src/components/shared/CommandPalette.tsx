'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import Dialog from '@mui/material/Dialog';
import { useColorScheme } from '@mui/material/styles';
import HomeIcon from '@mui/icons-material/Home';
import FolderIcon from '@mui/icons-material/Folder';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import ViewSidebarIcon from '@mui/icons-material/ViewSidebar';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUIStore } from '@/stores/uiStore';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { mode, setMode } = useColorScheme();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  const toggleOpen = useCallback(() => setOpen((prev) => !prev), []);

  const shortcuts = useMemo(
    () => [{ key: 'k', metaKey: true, handler: toggleOpen }],
    [toggleOpen],
  );

  useKeyboardShortcuts(shortcuts);

  const runCommand = useCallback(
    (command: () => void) => {
      setOpen(false);
      command();
    },
    [],
  );

  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: 'background.paper',
            backgroundImage: 'none',
            borderRadius: 2,
            overflow: 'hidden',
            mt: '-10vh',
          },
        },
      }}
    >
      <Command
        label="Command palette"
        style={{
          fontFamily: 'inherit',
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--mui-palette-divider)',
          }}
        >
          <Command.Input
            placeholder="Type a command or search..."
            autoFocus
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--mui-palette-text-primary)',
              fontSize: '1rem',
              fontFamily: 'inherit',
            }}
          />
        </div>

        <Command.List
          style={{
            maxHeight: 320,
            overflow: 'auto',
            padding: '8px',
          }}
        >
          <Command.Empty
            style={{
              padding: '24px 16px',
              textAlign: 'center',
              color: 'var(--mui-palette-text-secondary)',
              fontSize: '0.875rem',
            }}
          >
            No results found.
          </Command.Empty>

          <Command.Group
            heading="Navigation"
            style={{
              padding: '4px 0',
            }}
          >
            <CommandItem
              icon={<HomeIcon sx={{ fontSize: 18 }} />}
              label="Go to Home"
              onSelect={() => runCommand(() => router.push('/'))}
            />
            <CommandItem
              icon={<FolderIcon sx={{ fontSize: 18 }} />}
              label="Go to Sources"
              onSelect={() => runCommand(() => router.push('/sources'))}
            />
          </Command.Group>

          <Command.Separator style={{ height: 1, background: 'var(--mui-palette-divider)', margin: '4px 0' }} />

          <Command.Group
            heading="Actions"
            style={{
              padding: '4px 0',
            }}
          >
            <CommandItem
              icon={<Brightness4Icon sx={{ fontSize: 18 }} />}
              label="Toggle theme"
              onSelect={() =>
                runCommand(() => {
                  if (mode) setMode(mode === 'dark' ? 'light' : 'dark');
                })
              }
            />
            <CommandItem
              icon={<ViewSidebarIcon sx={{ fontSize: 18 }} />}
              label="Toggle sidebar"
              onSelect={() => runCommand(toggleSidebar)}
            />
          </Command.Group>
        </Command.List>
      </Command>
    </Dialog>
  );
}

function CommandItem({
  icon,
  label,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 12px',
        borderRadius: 8,
        cursor: 'pointer',
        color: 'var(--mui-palette-text-primary)',
        fontSize: '0.875rem',
        userSelect: 'none',
      }}
      data-cmdk-item=""
    >
      <span style={{ color: 'var(--mui-palette-text-secondary)', display: 'flex' }}>
        {icon}
      </span>
      {label}
    </Command.Item>
  );
}
