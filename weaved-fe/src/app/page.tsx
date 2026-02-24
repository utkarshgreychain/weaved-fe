import Box from '@mui/material/Box';
import { ChatInput } from '@/components/chat/ChatInput';
import { GreetingSection } from '@/components/home/GreetingSection';

export default function Home() {
  return (
    <Box className="flex flex-1 flex-col items-center justify-center px-4 py-8 gap-4">
      <GreetingSection />
      <ChatInput />
    </Box>
  );
}
