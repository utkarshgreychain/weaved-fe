'use client'

import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import { useAuthStore } from '@/stores/authStore'

export function GreetingSection() {
  const user = useAuthStore((s) => s.user)

  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <>
      <Avatar
        sx={{
          bgcolor: '#2563EB',
          width: 56,
          height: 56,
          fontSize: '1.25rem',
          fontWeight: 600,
        }}
      >
        {user?.name ? user.name.substring(0, 2).toUpperCase() : 'PD'}
      </Avatar>

      <Typography
        variant="h4"
        fontWeight={700}
        color="text.primary"
        textAlign="center"
      >
        Hey! {firstName}.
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
    </>
  )
}
