import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

export default function NotFound() {
  return (
    <Box className="flex flex-1 flex-col items-center justify-center gap-3 p-8 min-h-[50vh]">
      <Typography variant="h3" fontWeight={700} color="text.primary">
        404
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Page not found
      </Typography>
      <Button
        href="/"
        variant="outlined"
        sx={{ mt: 1, textTransform: 'none' }}
      >
        Go back home
      </Button>
    </Box>
  );
}
