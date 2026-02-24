import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { ChatInput } from '@/components/chat/ChatInput';

export default function Home() {
  return (
    <Box className="flex flex-1 flex-col items-center justify-center px-4 py-8 gap-4">
      <Avatar
        sx={{
          bgcolor: '#2563EB',
          width: 56,
          height: 56,
          fontSize: '1.25rem',
          fontWeight: 600,
        }}
      >
        PD
      </Avatar>

      <Typography
        variant="h4"
        fontWeight={700}
        color="text.primary"
        textAlign="center"
      >
        Hey! Utkarsh.
      </Typography>

      <Typography
        variant="body1"
        color="text.secondary"
        textAlign="center"
        maxWidth={600}
        sx={{ mb: 4 }}
      >
        You can ask, analyse and act across your enterprise knowledge, data &amp; apps
      </Typography>

      <ChatInput />
    </Box>
  );
}
