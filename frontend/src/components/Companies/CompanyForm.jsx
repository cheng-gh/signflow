/**
 * Company Create/Edit Form with Validation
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
  InputAdornment
} from '@mui/material';
import {
  Save,
  Cancel,
  Business,
  Email,
  Phone,
  People,
  Storage
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';

export default function CompanyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('CompanyForm');
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    company_name: '',
    contact_email: '',
    contact_phone: '',
    max_users: 5,
    max_documents_per_month: 100,
    storage_limit_gb: 5,
    is_active: true
  });

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      fetchCompany();
    }
  }, [id]);

  const fetchCompany = async () => {
    try {
      log.info(`Fetching company ${id}`);
      const response = await api.get(`/companies/${id}`);
      setFormData(response.data.data);
    } catch (err) {
      log.error('Failed to fetch company:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.company_name.trim()) {
      errors.company_name = 'שם החברה הוא שדה חובה';
    }

    if (!formData.contact_email.trim()) {
      errors.contact_email = 'אימייל הוא שדה חובה';
    } else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) {
      errors.contact_email = 'כתובת אימייל לא תקינה';
    }

    if (formData.max_users < 1) {
      errors.max_users = 'מספר משתמשים חייב להיות לפחות 1';
    }

    if (formData.max_documents_per_month < 1) {
      errors.max_documents_per_month = 'מספר מסמכים חייב להיות לפחות 1';
    }

    if (formData.storage_limit_gb < 1) {
      errors.storage_limit_gb = 'נפח אחסון חייב להיות לפחות 1GB';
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
      if (isEdit) {
        log.action('update_company', { companyId: id });
        await api.put(`/companies/${id}`, formData);
        notifications.formSuccess('החברה עודכנה');
      } else {
        log.action('create_company');
        await api.post('/companies', formData);
        notifications.formSuccess('החברה נוצרה', 'נוצרה');
      }

      navigate('/companies');
    } catch (err) {
      log.error('Failed to save company:', err);
      setError(err.errorDetails);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען נתוני חברה..." />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'עריכת חברה' : 'חברה חדשה'}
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
                label="שם החברה"
                value={formData.company_name}
                onChange={handleChange('company_name')}
                error={Boolean(fieldErrors.company_name)}
                helperText={fieldErrors.company_name}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Business />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="אימייל ליצירת קשר"
                type="email"
                value={formData.contact_email}
                onChange={handleChange('contact_email')}
                error={Boolean(fieldErrors.contact_email)}
                helperText={fieldErrors.contact_email}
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
                label="טלפון"
                value={formData.contact_phone}
                onChange={handleChange('contact_phone')}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={handleChange('is_active')}
                    disabled={saving}
                  />
                }
                label="חברה פעילה"
              />
            </Grid>
          </Grid>

          {/* Limits */}
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            מגבלות ומכסות
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="מספר משתמשים מקסימלי"
                value={formData.max_users}
                onChange={handleChange('max_users')}
                error={Boolean(fieldErrors.max_users)}
                helperText={fieldErrors.max_users}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <People />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="מסמכים לחודש"
                value={formData.max_documents_per_month}
                onChange={handleChange('max_documents_per_month')}
                error={Boolean(fieldErrors.max_documents_per_month)}
                helperText={fieldErrors.max_documents_per_month}
                disabled={saving}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="נפח אחסון (GB)"
                value={formData.storage_limit_gb}
                onChange={handleChange('storage_limit_gb')}
                error={Boolean(fieldErrors.storage_limit_gb)}
                helperText={fieldErrors.storage_limit_gb}
                disabled={saving}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Storage />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>

          {/* Actions */}
          <Box display="flex" gap={2} justifyContent="flex-end" mt={4}>
            <Button
              variant="outlined"
              startIcon={<Cancel />}
              onClick={() => navigate('/companies')}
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
