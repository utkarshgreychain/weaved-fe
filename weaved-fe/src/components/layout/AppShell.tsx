'use client';

import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { AppHeader } from '@/components/layout/AppHeader';
import { Sidebar, SIDEBAR_WIDTH } from '@/components/layout/Sidebar';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { useUIStore } from '@/stores/uiStore';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  // Skip shell chrome for login and auth pages
  if (pathname === '/login' || pathname.startsWith('/auth/')) {
    return <>{children}</>;
  }

  const mainMarginLeft = isDesktop && sidebarOpen ? SIDEBAR_WIDTH : 0;

  return (
    <Box className="flex min-h-screen flex-col">
      <AppHeader />
      <Sidebar />
      <CommandPalette />

      {/* History toggle below header on desktop */}
      {isDesktop && (
        <Box
          sx={{
            position: 'fixed',
            top: 64,
            left: 16,
            zIndex: (t) => t.zIndex.drawer - 1,
            pt: 1,
          }}
        >
          <Chip
            icon={<ViewSidebarOutlinedIcon sx={{ fontSize: 18 }} />}
            label="History"
            variant="outlined"
            size="small"
            onClick={toggleSidebar}
            sx={{
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          />
        </Box>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: '64px',
          ml: `${mainMarginLeft}px`,
          transition: 'margin-left 225ms cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
