/**
 * Document Create/Edit Form with File Upload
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
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Save,
  Cancel,
  CloudUpload,
  Delete,
  Description,
  Add,
  Person
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';

export default function DocumentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('DocumentForm');
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null,
    signers: []
  });

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [newSignerEmail, setNewSignerEmail] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchDocument();
    }
  }, [id]);

  const fetchDocument = async () => {
    try {
      log.info(`Fetching document ${id}`);
      const response = await api.get(`/documents/${id}`);
      const doc = response.data.data;

      if (doc.status !== 'draft') {
        notifications.warning('ניתן לערוך רק מסמכים בטיוטה');
        navigate(`/documents/${id}`);
        return;
      }

      setFormData({
        title: doc.title,
        description: doc.description || '',
        file: null, // File can't be loaded back
        signers: doc.signers || []
      });
    } catch (err) {
      log.error('Failed to fetch document:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.title.trim()) {
      errors.title = 'כותרת המסמך היא שדה חובה';
    }

    if (!isEdit && !formData.file) {
      errors.file = 'יש להעלות קובץ';
    }

    if (formData.signers.length === 0) {
      errors.signers = 'יש להוסיף לפחות חותם אחד';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });

    // Clear field error
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: null });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        setFieldErrors({ ...fieldErrors, file: 'ניתן להעלות רק קבצי PDF או Word' });
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setFieldErrors({ ...fieldErrors, file: 'גודל הקובץ לא יכול לעבור 10MB' });
        return;
      }

      setFormData({ ...formData, file });
      setFieldErrors({ ...fieldErrors, file: null });
    }
  };

  const handleAddSigner = () => {
    if (!newSignerEmail) {
      notifications.warning('נא להזין כתובת אימייל');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(newSignerEmail)) {
      notifications.warning('כתובת אימייל לא תקינה');
      return;
    }

    if (formData.signers.some(s => s.email === newSignerEmail)) {
      notifications.warning('חותם זה כבר נוסף');
      return;
    }

    setFormData({
      ...formData,
      signers: [...formData.signers, { email: newSignerEmail, order: formData.signers.length + 1 }]
    });
    setNewSignerEmail('');
    setFieldErrors({ ...fieldErrors, signers: null });
  };

  const handleRemoveSigner = (email) => {
    setFormData({
      ...formData,
      signers: formData.signers.filter(s => s.email !== email).map((s, index) => ({ ...s, order: index + 1 }))
    });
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
      const submitFormData = new FormData();
      submitFormData.append('title', formData.title);
      submitFormData.append('description', formData.description);
      submitFormData.append('signers', JSON.stringify(formData.signers));

      if (formData.file) {
        submitFormData.append('file', formData.file);
      }

      if (isEdit) {
        log.action('update_document', { documentId: id });
        await api.put(`/documents/${id}`, submitFormData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        notifications.formSuccess('המסמך עודכן');
      } else {
        log.action('create_document');
        await api.post('/documents', submitFormData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        notifications.formSuccess('המסמך נוצר', 'נוצר');
      }

      navigate('/documents');
    } catch (err) {
      log.error('Failed to save document:', err);
      setError(err.errorDetails);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען נתוני מסמך..." />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'עריכת מסמך' : 'מסמך חדש'}
      </Typography>

      <ErrorAlert error={error} onClose={() => setError(null)} />

      <Paper sx={{ p: 3, mt: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          {/* Basic Info */}
          <Typography variant="h6" gutterBottom>
            פרטי המסמך
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="כותרת"
                value={formData.title}
                onChange={handleChange('title')}
                error={Boolean(fieldErrors.title)}
                helperText={fieldErrors.title}
                disabled={saving}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="תיאור"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={saving}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
                disabled={saving}
                fullWidth={!formData.file}
              >
                {formData.file ? formData.file.name : (isEdit ? 'העלה קובץ חדש (אופציונלי)' : 'העלה קובץ')}
                <input
                  type="file"
                  hidden
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                />
              </Button>
              {fieldErrors.file && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                  {fieldErrors.file}
                </Typography>
              )}
            </Grid>
          </Grid>

          {/* Signers */}
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            חותמים
          </Typography>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2} mb={2}>
            <Grid item xs={10}>
              <TextField
                fullWidth
                label="אימייל חותם"
                type="email"
                value={newSignerEmail}
                onChange={(e) => setNewSignerEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSigner())}
                disabled={saving}
                placeholder="example@domain.com"
              />
            </Grid>
            <Grid item xs={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Add />}
                onClick={handleAddSigner}
                disabled={saving}
                sx={{ height: '56px' }}
              >
                הוסף
              </Button>
            </Grid>
          </Grid>

          {fieldErrors.signers && (
            <Typography variant="caption" color="error" sx={{ mb: 2, display: 'block' }}>
              {fieldErrors.signers}
            </Typography>
          )}

          {formData.signers.length > 0 && (
            <Paper variant="outlined" sx={{ mt: 2 }}>
              <List>
                {formData.signers.map((signer, index) => (
                  <ListItem key={signer.email}>
                    <Chip
                      label={index + 1}
                      size="small"
                      color="primary"
                      sx={{ mr: 2 }}
                    />
                    <Person sx={{ mr: 1 }} color="action" />
                    <ListItemText primary={signer.email} />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleRemoveSigner(signer.email)}
                        disabled={saving}
                      >
                        <Delete />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}

          {/* Actions */}
          <Box display="flex" gap={2} justifyContent="flex-end" mt={4}>
            <Button
              variant="outlined"
              startIcon={<Cancel />}
              onClick={() => navigate('/documents')}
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
