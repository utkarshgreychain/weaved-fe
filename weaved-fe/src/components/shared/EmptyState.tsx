import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <Box className="flex flex-1 flex-col items-center justify-center gap-2 p-8">
      {icon && (
        <Box sx={{ color: 'text.disabled', mb: 1 }}>
          {icon}
        </Box>
      )}
      <Typography variant="h6" color="text.primary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" textAlign="center" maxWidth={360}>
          {description}
        </Typography>
      )}
    </Box>
  );
}
