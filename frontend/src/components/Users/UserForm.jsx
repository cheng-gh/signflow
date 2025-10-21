/**
 * User Create/Edit Form with Validation
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Divider,
  Switch,
  FormControlLabel,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText
} from '@mui/material';
import {
  Save,
  Cancel,
  Person,
  Email,
  Lock,
  Business,
  Badge
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';
import { useAuth } from '../../contexts/AuthContext';

export default function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('UserForm');
  const { user: currentUser } = useAuth();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    password_confirm: '',
    role: 'user',
    company_id: '',
    is_active: true
  });

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetchCompanies();
    if (isEdit) {
      fetchUser();
    }
  }, [id]);

  const fetchCompanies = async () => {
    try {
      const response = await api.get('/companies');
      setCompanies(response.data.data.companies.filter(c => c.is_active));
    } catch (err) {
      log.error('Failed to fetch companies:', err);
    }
  };

  const fetchUser = async () => {
    try {
      log.info(`Fetching user ${id}`);
      const response = await api.get(`/users/${id}`);
      const userData = response.data.data;
      setFormData({
        email: userData.email,
        full_name: userData.full_name,
        password: '',
        password_confirm: '',
        role: userData.role,
        company_id: userData.company_id || '',
        is_active: userData.is_active
      });
    } catch (err) {
      log.error('Failed to fetch user:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.full_name.trim()) {
      errors.full_name = 'שם מלא הוא שדה חובה';
    }

    if (!formData.email.trim()) {
      errors.email = 'אימייל הוא שדה חובה';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'כתובת אימייל לא תקינה';
    }

    if (!isEdit) {
      if (!formData.password) {
        errors.password = 'סיסמה היא שדה חובה';
      } else if (formData.password.length < 8) {
        errors.password = 'סיסמה חייבת להכיל לפחות 8 תווים';
      }

      if (formData.password !== formData.password_confirm) {
        errors.password_confirm = 'הסיסמאות אינן תואמות';
      }
    } else if (formData.password) {
      if (formData.password.length < 8) {
        errors.password = 'סיסמה חייבת להכיל לפחות 8 תווים';
      }
      if (formData.password !== formData.password_confirm) {
        errors.password_confirm = 'הסיסמאות אינן תואמות';
      }
    }

    if (formData.role !== 'super_admin' && !formData.company_id) {
      errors.company_id = 'יש לבחור חברה';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox'
      ? e.target.checked
      : e.target.value;

    setFormData({ ...formData, [field]: value });

    // Clear field error
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      notifications.warning('נא למלא את כל השדות הנדרשים');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const submitData = { ...formData };

      // Remove password fields if empty in edit mode
      if (isEdit && !submitData.password) {
        delete submitData.password;
        delete submitData.password_confirm;
      }

      // Remove password_confirm from submission
      delete submitData.password_confirm;

      // Remove company_id if super_admin
      if (submitData.role === 'super_admin') {
        delete submitData.company_id;
      }

      if (isEdit) {
        log.action('update_user', { userId: id });
        await api.put(`/users/${id}`, submitData);
        notifications.formSuccess('המשתמש עודכן');
      } else {
        log.action('create_user');
        await api.post('/users', submitData);
        notifications.formSuccess('המשתמש נוצר', 'נוצר');
      }

      navigate('/users');
    } catch (err) {
      log.error('Failed to save user:', err);
      setError(err.errorDetails);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען נתוני משתמש..." />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'עריכת משתמש' : 'משתמש חדש'}
      </Typography>

      <ErrorAlert error={error} onClose={() => setError(null)} />

      <Paper sx={{ p: 3, mt: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          {/* Basic Info */}
          <Typography variant="h6" gutterBottom>
            פרטים כלליים
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="שם מלא"
                value={formData.full_name}
                onChange={handleChange('full_name')}
                error={Boolean(fieldErrors.full_name)}
                helperText={fieldErrors.full_name}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="אימייל"
                type="email"
                value={formData.email}
                onChange={handleChange('email')}
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required={!isEdit}
                label={isEdit ? 'סיסמה חדשה (אופציונלי)' : 'סיסמה'}
                type="password"
                value={formData.password}
                onChange={handleChange('password')}
                error={Boolean(fieldErrors.password)}
                helperText={fieldErrors.password || (isEdit ? 'השאר ריק אם לא רוצה לשנות' : '')}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required={!isEdit && formData.password}
                label="אימות סיסמה"
                type="password"
                value={formData.password_confirm}
                onChange={handleChange('password_confirm')}
                error={Boolean(fieldErrors.password_confirm)}
                helperText={fieldErrors.password_confirm}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>

          {/* Role & Company */}
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            תפקיד וחברה
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl
                fullWidth
                error={Boolean(fieldErrors.role)}
                disabled={saving}
              >
                <InputLabel>תפקיד</InputLabel>
                <Select
                  value={formData.role}
                  label="תפקיד"
                  onChange={handleChange('role')}
                  startAdornment={
                    <InputAdornment position="start">
                      <Badge />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="user">משתמש</MenuItem>
                  <MenuItem value="company_admin">מנהל חברה</MenuItem>
                  {currentUser?.role === 'super_admin' && (
                    <MenuItem value="super_admin">מנהל מערכת</MenuItem>
                  )}
                </Select>
                {fieldErrors.role && (
                  <FormHelperText>{fieldErrors.role}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            {formData.role !== 'super_admin' && (
              <Grid item xs={12} md={6}>
                <FormControl
                  fullWidth
                  required
                  error={Boolean(fieldErrors.company_id)}
                  disabled={saving}
                >
                  <InputLabel>חברה</InputLabel>
                  <Select
                    value={formData.company_id}
                    label="חברה"
                    onChange={handleChange('company_id')}
                    startAdornment={
                      <InputAdornment position="start">
                        <Business />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="">
                      <em>בחר חברה</em>
                    </MenuItem>
                    {companies.map((company) => (
                      <MenuItem key={company.id} value={company.id}>
                        {company.company_name}
                      </MenuItem>
                    ))}
                  </Select>
                  {fieldErrors.company_id && (
                    <FormHelperText>{fieldErrors.company_id}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
            )}

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={handleChange('is_active')}
                    disabled={saving}
                  />
                }
                label="משתמש פעיל"
              />
            </Grid>
          </Grid>

          {/* Actions */}
          <Box display="flex" gap={2} justifyContent="flex-end" mt={4}>
            <Button
              variant="outlined"
              startIcon={<Cancel />}
              onClick={() => navigate('/users')}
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
              {saving ? 'שומר...' : 'שמירה'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
