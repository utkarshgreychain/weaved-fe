'use client';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import Switch from '@mui/material/Switch';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import InboxIcon from '@mui/icons-material/Inbox';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useUIStore } from '@/stores/uiStore';

const SIDEBAR_WIDTH = 300;

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <Box className="flex h-full flex-col" sx={{ width: SIDEBAR_WIDTH }}>
      {/* Header */}
      <Box className="flex items-center justify-between px-4 py-3">
        <Typography variant="subtitle1" fontWeight={600}>
          History
        </Typography>
        <Box className="flex items-center gap-1">
          <Typography variant="caption" color="text.secondary">
            Starred
          </Typography>
          <Switch size="small" disabled />
          <IconButton
            size="small"
            onClick={onClose}
            aria-label="collapse sidebar"
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Empty state */}
      <Box className="flex flex-1 flex-col items-center justify-center gap-2 px-4">
        <InboxIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
        <Typography variant="body2" color="text.secondary" textAlign="center">
          No conversations yet
        </Typography>
        <Typography variant="caption" color="text.disabled" textAlign="center">
          Start a conversation to see your history here
        </Typography>
      </Box>
    </Box>
  );
}

export function Sidebar() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  if (isDesktop) {
    return (
      <Drawer
        variant="persistent"
        open={sidebarOpen}
        sx={{
          width: sidebarOpen ? SIDEBAR_WIDTH : 0,
          flexShrink: 0,
          transition: 'width 225ms cubic-bezier(0.4, 0, 0.2, 1)',
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            top: 64,
            height: 'calc(100% - 64px)',
            borderRight: 1,
            borderColor: 'divider',
          },
        }}
      >
        <SidebarContent onClose={toggleSidebar} />
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="temporary"
      open={sidebarOpen}
      onClose={() => setSidebarOpen(false)}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
        },
      }}
    >
      <SidebarContent onClose={() => setSidebarOpen(false)} />
    </Drawer>
  );
}

export { SIDEBAR_WIDTH };
