'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import GoogleIcon from '@mui/icons-material/Google'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      setError(null)

      const supabase = createClient()
      const { data, error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }

      if (data?.url) {
        window.location.href = data.url
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoading(false)
    }
  }

  return (
    <Box
      className="flex flex-1 flex-col items-center justify-center px-4 py-8"
      sx={{ minHeight: '100vh' }}
    >
      <Paper
        elevation={0}
        className="flex flex-col items-center gap-6 p-8"
        sx={{
          maxWidth: 400,
          width: '100%',
          border: 1,
          borderColor: 'divider',
        }}
      >
        {/* Logo */}
        <Typography
          sx={{
            fontFamily: 'var(--font-playfair), "Playfair Display", serif',
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: '2rem',
            color: 'primary.main',
            textAlign: 'center',
          }}
        >
          Weaved
        </Typography>

        {/* Subtitle */}
        <Typography
          variant="h6"
          textAlign="center"
          color="text.primary"
          fontWeight={500}
        >
          Welcome to Weaved
        </Typography>

        {/* Description */}
        <Typography
          variant="body2"
          textAlign="center"
          color="text.secondary"
        >
          Sign in with your Google account to continue
        </Typography>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" className="w-full">
            {error}
          </Alert>
        )}

        {/* Google Sign-in Button or Loading */}
        {loading ? (
          <CircularProgress size={40} />
        ) : (
          <Button
            variant="contained"
            fullWidth
            size="large"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            sx={{
              mt: 2,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
            }}
          >
            Sign in with Google
          </Button>
        )}
      </Paper>
    </Box>
  )
}
