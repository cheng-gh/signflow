import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container, Paper, TextField, Button,
  Typography, Box, Alert
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    console.log('Login attempt:', { email })

    try {
      const user = await login(email, password)
      console.log('Login successful:', user)
      navigate('/')
    } catch (err) {
      console.error('Login error:', err)
      console.error('Error response:', err.response)

      const errorMessage = err.response?.data?.detail ||
                          err.response?.data?.error ||
                          err.message ||
                          'Login failed. Please try again.'

      console.error('Error message shown to user:', errorMessage)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          {t('auth.login')}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            fullWidth
            margin="normal"
            label={t('auth.password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            fullWidth
            variant="contained"
            type="submit"
            disabled={loading}
            sx={{ mt: 3 }}
          >
            {loading ? t('common.loading') : t('auth.loginButton')}
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}
