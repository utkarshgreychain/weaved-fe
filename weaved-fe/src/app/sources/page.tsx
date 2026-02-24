import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { EmptyState } from '@/components/shared/EmptyState';

export default function SourcesPage() {
  return (
    <Box className="flex flex-1 flex-col p-4 md:p-6 gap-4">
      {/* Header with filters */}
      <Box className="flex flex-wrap items-center gap-3">
        <Typography variant="h6" fontWeight={600} className="mr-2">
          Sources
        </Typography>
        <Chip label="Tags" variant="outlined" size="small" disabled />
        <Chip label="Type" variant="outlined" size="small" disabled />
        <Chip label="Status" variant="outlined" size="small" disabled />
        <Chip label="Sort by" variant="outlined" size="small" disabled />

        <Box className="flex-1" />

        <Box className="flex items-center gap-2">
          <Typography variant="caption" color="text.secondary">
            My sources
          </Typography>
          <Switch size="small" disabled />
          <Typography variant="caption" color="text.secondary">
            Starred
          </Typography>
          <Switch size="small" disabled />
        </Box>

        <TextField
          size="small"
          placeholder="Search..."
          disabled
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ width: 160 }}
        />

        <Button
          variant="contained"
          size="small"
          startIcon={<UploadFileIcon />}
          disabled
          sx={{
            textTransform: 'none',
            bgcolor: '#2563EB',
            '&.Mui-disabled': { bgcolor: '#2563EB', color: 'white', opacity: 0.7 },
          }}
        >
          Upload
        </Button>
      </Box>

      {/* Empty state */}
      <EmptyState
        icon={<FolderOpenIcon sx={{ fontSize: 64 }} />}
        title="Sources"
        description="Document management coming soon. Upload and manage your files here."
      />
    </Box>
  );
}
