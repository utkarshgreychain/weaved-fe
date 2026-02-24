'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import MicIcon from '@mui/icons-material/Mic';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';

export function ChatInput() {
  return (
    <Box className="w-full max-w-2xl mx-auto px-4">
      <Box
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 3,
          overflow: 'hidden',
          '&:hover': { borderColor: 'primary.main' },
          transition: 'border-color 200ms',
        }}
      >
        {/* Text input area */}
        <Box
          component="textarea"
          placeholder="How can I help you today?"
          disabled
          rows={2}
          sx={{
            width: '100%',
            bgcolor: 'transparent',
            color: 'text.primary',
            border: 'none',
            outline: 'none',
            resize: 'none',
            p: 2,
            pb: 1,
            fontFamily: 'inherit',
            fontSize: '0.95rem',
            '&::placeholder': { color: 'text.disabled' },
            '&:disabled': { color: 'text.primary', WebkitTextFillColor: 'unset' },
          }}
        />

        {/* Controls bar */}
        <Box className="flex items-center justify-between px-2 pb-2 gap-2">
          <Box className="flex items-center gap-1">
            <IconButton size="small" disabled aria-label="attach file">
              <AddIcon fontSize="small" />
            </IconButton>
            <Chip
              icon={<BuildOutlinedIcon sx={{ fontSize: 16 }} />}
              label="Skills (0)"
              variant="outlined"
              size="small"
              disabled
              sx={{ fontSize: '0.75rem' }}
            />
          </Box>

          <Box className="flex items-center gap-1">
            <Chip
              icon={<SmartToyOutlinedIcon sx={{ fontSize: 16 }} />}
              label="Auto"
              variant="outlined"
              size="small"
              disabled
              sx={{ fontSize: '0.75rem' }}
            />
            <IconButton size="small" disabled aria-label="voice input">
              <MicIcon fontSize="small" />
            </IconButton>
            <Button
              variant="contained"
              size="small"
              disabled
              sx={{
                textTransform: 'none',
                bgcolor: '#2563EB',
                '&.Mui-disabled': { bgcolor: '#2563EB', color: 'white', opacity: 0.7 },
                borderRadius: 2,
                px: 2.5,
              }}
            >
              Ask
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Disclaimer */}
      <Typography
        variant="caption"
        color="text.disabled"
        className="block text-center mt-2"
      >
        Verify critical details. AI may have errors.
      </Typography>
    </Box>
  );
}
