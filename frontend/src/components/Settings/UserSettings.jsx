/**
 * User Settings and Profile Management
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Divider,
  Avatar,
  Tab,
  Tabs
} from '@mui/material';
import {
  Save,
  Person,
  Lock,
  Email,
  Badge
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';
import { useAuth } from '../../contexts/AuthContext';

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function UserSettings() {
  const navigate = useNavigate();
  const log = useLogger('UserSettings');
  const { user: currentUser, updateUser } = useAuth();

  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [profileData, setProfileData] = useState({
    full_name: '',
    email: ''
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfileData({
        full_name: currentUser.full_name || '',
        email: currentUser.email || ''
      });
    }
  }, [currentUser]);

  const validateProfile = () => {
    const errors = {};

    if (!profileData.full_name.trim()) {
      errors.full_name = 'שם מלא הוא שדה חובה';
    }

    if (!profileData.email.trim()) {
      errors.email = 'אימייל הוא שדה חובה';
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      errors.email = 'כתובת אימייל לא תקינה';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordData.current_password) {
      errors.current_password = 'נא להזין סיסמה נוכחית';
    }

    if (!passwordData.new_password) {
      errors.new_password = 'נא להזין סיסמה חדשה';
    } else if (passwordData.new_password.length < 8) {
      errors.new_password = 'הסיסמה חייבת להכיל לפחות 8 תווים';
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      errors.confirm_password = 'הסיסמאות אינן תואמות';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileChange = (field) => (e) => {
    setProfileData({ ...profileData, [field]: e.target.value });
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: null });
    }
  };

  const handlePasswordChange = (field) => (e) => {
    setPasswordData({ ...passwordData, [field]: e.target.value });
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: null });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!validateProfile()) {
      notifications.warning('נא למלא את כל השדות הנדרשים');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      log.action('update_profile');
      const response = await api.put('/users/me', profileData);

      // Update user in context
      if (updateUser) {
        updateUser(response.data.data);
      }

      notifications.formSuccess('הפרופיל עודכן');
    } catch (err) {
      log.error('Failed to update profile:', err);
      setError(err.errorDetails);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword()) {
      notifications.warning('נא למלא את כל השדות הנדרשים');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      log.action('change_password');
      await api.put('/users/me/password', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });

      notifications.success('הסיסמה שונתה בהצלחה');

      // Clear password fields
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (err) {
      log.error('Failed to change password:', err);
      setError(err.errorDetails);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען הגדרות..." />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        הגדרות משתמש
      </Typography>

      <Paper sx={{ mt: 3 }}>
        {/* Profile Header */}
        <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: '2rem' }}>
            {currentUser?.full_name?.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h6">{currentUser?.full_name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {currentUser?.email}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {currentUser?.role === 'super_admin' && 'מנהל מערכת'}
              {currentUser?.role === 'company_admin' && 'מנהל חברה'}
              {currentUser?.role === 'user' && 'משתמש'}
            </Typography>
          </Box>
        </Box>

        <Divider />

        {/* Tabs */}
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ px: 3 }}>
          <Tab label="פרופיל" />
          <Tab label="שינוי סיסמה" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          <ErrorAlert error={error} onClose={() => setError(null)} />

          {/* Profile Tab */}
          <TabPanel value={tabValue} index={0}>
            <Box component="form" onSubmit={handleProfileSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="שם מלא"
                    value={profileData.full_name}
                    onChange={handleProfileChange('full_name')}
                    error={Boolean(fieldErrors.full_name)}
                    helperText={fieldErrors.full_name}
                    disabled={saving}
                    InputProps={{
                      startAdornment: <Person sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="אימייל"
                    type="email"
                    value={profileData.email}
                    onChange={handleProfileChange('email')}
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email}
                    disabled={saving}
                    InputProps={{
                      startAdornment: <Email sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    disabled
                    label="תפקיד"
                    value={
                      currentUser?.role === 'super_admin' ? 'מנהל מערכת' :
                      currentUser?.role === 'company_admin' ? 'מנהל חברה' : 'משתמש'
                    }
                    InputProps={{
                      startAdornment: <Badge sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box display="flex" gap={2} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      onClick={() => navigate('/')}
                      disabled={saving}
                    >
                      ביטול
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? 'שומר...' : 'שמור שינויים'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </TabPanel>

          {/* Password Tab */}
          <TabPanel value={tabValue} index={1}>
            <Box component="form" onSubmit={handlePasswordSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    required
                    label="סיסמה נוכחית"
                    type="password"
                    value={passwordData.current_password}
                    onChange={handlePasswordChange('current_password')}
                    error={Boolean(fieldErrors.current_password)}
                    helperText={fieldErrors.current_password}
                    disabled={saving}
                    InputProps={{
                      startAdornment: <Lock sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="סיסמה חדשה"
                    type="password"
                    value={passwordData.new_password}
                    onChange={handlePasswordChange('new_password')}
                    error={Boolean(fieldErrors.new_password)}
                    helperText={fieldErrors.new_password}
                    disabled={saving}
                    InputProps={{
                      startAdornment: <Lock sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="אימות סיסמה"
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={handlePasswordChange('confirm_password')}
                    error={Boolean(fieldErrors.confirm_password)}
                    helperText={fieldErrors.confirm_password}
                    disabled={saving}
                    InputProps={{
                      startAdornment: <Lock sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box display="flex" gap={2} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setPasswordData({
                          current_password: '',
                          new_password: '',
                          confirm_password: ''
                        });
                        setFieldErrors({});
                      }}
                      disabled={saving}
                    >
                      איפוס
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? 'משנה...' : 'שנה סיסמה'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </TabPanel>
        </Box>
      </Paper>
    </Box>
  );
}
