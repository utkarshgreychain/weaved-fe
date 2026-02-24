'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { useUIStore } from '@/stores/uiStore';

const NAV_TABS = [
  { label: 'Home', href: '/' },
  { label: 'Sources', href: '/sources' },
] as const;

function getActiveTab(pathname: string): number {
  if (pathname === '/sources' || pathname.startsWith('/sources/')) return 1;
  return 0;
}

export function AppHeader() {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const activeTab = getActiveTab(pathname);

  return (
    <AppBar
      position="fixed"
      color="default"
      elevation={0}
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.default',
        zIndex: (t) => t.zIndex.drawer + 1,
      }}
    >
      <Toolbar className="flex items-center justify-between px-4">
        {/* Left: Logo + History button on mobile */}
        <Box className="flex items-center gap-2 min-w-0">
          {isMobile && (
            <IconButton
              aria-label="open sidebar"
              onClick={toggleSidebar}
              edge="start"
              size="small"
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            component={Link}
            href="/"
            sx={{
              fontFamily: 'var(--font-playfair), "Playfair Display", serif',
              fontStyle: 'italic',
              fontWeight: 600,
              fontSize: '1.5rem',
              color: 'primary.main',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Weaved
          </Typography>
        </Box>

        {/* Center: Navigation tabs (hidden on mobile) */}
        {!isMobile && (
          <Box className="absolute left-1/2 -translate-x-1/2">
            <Tabs
              value={activeTab}
              textColor="inherit"
              indicatorColor="primary"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontSize: '0.95rem',
                  minWidth: 80,
                },
              }}
            >
              {NAV_TABS.map((tab) => (
                <Tab
                  key={tab.href}
                  label={tab.label}
                  component={Link}
                  href={tab.href}
                />
              ))}
            </Tabs>
          </Box>
        )}

        {/* Right: Model selector, theme toggle, avatar */}
        <Box className="flex items-center gap-1 sm:gap-2">
          {!isMobile && (
            <Chip
              label="Select model"
              variant="outlined"
              size="small"
              disabled
              sx={{ fontSize: '0.75rem' }}
            />
          )}
          <ThemeToggle />
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              width: 32,
              height: 32,
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            U
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
