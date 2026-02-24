import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

export default function Home() {
  return (
    <Box className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Typography variant="h3">Weaved</Typography>
      <Typography variant="body1" className="text-gray-400">
        Foundation shell loading...
      </Typography>
      <Button variant="contained" color="primary">
        Test Button
      </Button>
    </Box>
  );
}
