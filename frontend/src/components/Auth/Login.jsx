import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  InputAdornment,
  IconButton,
  Checkbox,
  FormControlLabel,
  Link,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';
import ErrorAlert from '../Common/ErrorAlert';

export default function Login() {
  const { t } = useTranslation();
  const { login, user, loading: authLoading, isInitialized } = useAuth();
  const navigate = useNavigate();
  const log = useLogger('Login');

  // Redirect to dashboard if already logged in (only after auth is initialized)
  useEffect(() => {
    if (isInitialized && !authLoading && user) {
      console.log('👤 User already logged in, redirecting to dashboard...');
      navigate('/dashboard', { replace: true });
    }
  }, [user, authLoading, isInitialized, navigate]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const validateForm = () => {
    const errors = {};

    if (!formData.email) {
      errors.email = 'נא להזין כתובת אימייל';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'כתובת אימייל לא תקינה';
    }

    if (!formData.password) {
      errors.password = 'נא להזין סיסמה';
    } else if (formData.password.length < 6) {
      errors.password = 'הסיסמה חייבת להכיל לפחות 6 תווים';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setFormData({
      ...formData,
      [field]: field === 'rememberMe' ? e.target.checked : e.target.value
    });
    // Clear field error when user types
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: null });
    }
    // Clear general error
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      notifications.warning('נא למלא את כל השדות הנדרשים');
      return;
    }

    setLoading(true);
    setError(null);

    log.action('login_attempt', { email: formData.email });

    try {
      const user = await login(formData.email, formData.password, formData.rememberMe);

      log.action('login_success', { userId: user.id, role: user.role });
      notifications.success(`ברוך הבא ${user.full_name}!`);

      // Navigate to dashboard with replace to avoid back button issues
      navigate('/dashboard', { replace: true });
    } catch (err) {
      log.error('Login failed:', err);
      setError(err.errorDetails);
      // Error notification is shown by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }} elevation={3}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            {t('auth.login')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            התחבר לחשבון שלך
          </Typography>
        </Box>

        <ErrorAlert error={error} onClose={() => setError(null)} />

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label={t('auth.email')}
            type="email"
            value={formData.email}
            onChange={handleChange('email')}
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email />
                </InputAdornment>
              )
            }}
            autoComplete="email"
            autoFocus
          />

          <TextField
            fullWidth
            margin="normal"
            label={t('auth.password')}
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange('password')}
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password}
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
            autoComplete="current-password"
          />

          <Box display="flex" justifyContent="space-between" alignItems="center" my={2}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.rememberMe}
                  onChange={handleChange('rememberMe')}
                  disabled={loading}
                />
              }
              label="זכור אותי"
            />
            <Link href="#" underline="hover">
              שכחת סיסמה?
            </Link>
          </Box>

          <Button
            fullWidth
            variant="contained"
            size="large"
            type="submit"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              t('auth.loginButton')
            )}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
