/**
 * Document Detail View with Signature Status
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
  LinearProgress,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  Edit,
  ArrowBack,
  Description,
  CheckCircle,
  Pending,
  Cancel as CancelIcon,
  Download,
  Send,
  Person,
  CalendarToday,
  Business
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import ConfirmDialog from '../Common/ConfirmDialog';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';

export default function DocumentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('DocumentDetail');

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });

  useEffect(() => {
    fetchDocumentDetails();
  }, [id]);

  const fetchDocumentDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      log.info(`Fetching document details for ${id}`);
      const response = await api.get(`/documents/${id}`);
      setDocument(response.data.data);
    } catch (err) {
      log.error('Failed to fetch document details:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      log.action('download_document', { documentId: id });
      const response = await api.get(`/documents/${id}/download`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', document.file_name || 'document.pdf');
      window.document.body.appendChild(link);
      link.click();
      link.remove();

      notifications.success('הקובץ הורד בהצלחה');
    } catch (err) {
      log.error('Failed to download document:', err);
      notifications.error('שגיאה בהורדת הקובץ');
    }
  };

  const handleSendForSignature = () => {
    setConfirmDialog({
      open: true,
      title: 'שליחה לחתימה',
      message: `האם אתה בטוח שברצונך לשלוח את "${document.title}" לחתימה?`,
      onConfirm: confirmSendForSignature,
      severity: 'info'
    });
  };

  const confirmSendForSignature = async () => {
    try {
      log.action('send_for_signature', { documentId: id });
      await api.post(`/documents/${id}/send`);
      notifications.success(`"${document.title}" נשלח לחתימה בהצלחה`);
      fetchDocumentDetails();
    } catch (err) {
      log.error('Failed to send document for signature:', err);
    } finally {
      setConfirmDialog({ open: false });
    }
  };

  const handleSign = () => {
    navigate(`/documents/${id}/sign`);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { label: 'טיוטה', color: 'default', icon: <Description /> },
      pending: { label: 'ממתין לחתימה', color: 'warning', icon: <Pending /> },
      signed: { label: 'נחתם', color: 'success', icon: <CheckCircle /> },
      cancelled: { label: 'בוטל', color: 'error', icon: <CancelIcon /> }
    };

    const config = statusConfig[status] || statusConfig.draft;
    return (
      <Chip
        label={config.label}
        color={config.color}
        icon={config.icon}
      />
    );
  };

  const getSignerStatus = (signer) => {
    if (signer.signed_at) {
      return { label: 'חתם', color: 'success', icon: <CheckCircle /> };
    }
    if (document.status === 'pending') {
      return { label: 'ממתין', color: 'warning', icon: <Pending /> };
    }
    return { label: 'לא נשלח', color: 'default', icon: <Pending /> };
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען פרטי מסמך..." />;
  }

  if (error) {
    return (
      <Box>
        <ErrorAlert error={error} />
        <Button onClick={() => navigate('/documents')}>חזרה לרשימה</Button>
      </Box>
    );
  }

  const signedCount = document.signers?.filter(s => s.signed_at).length || 0;
  const totalSigners = document.signers?.length || 0;
  const progress = totalSigners > 0 ? (signedCount / totalSigners) * 100 : 0;

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/documents')}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h4">{document.title}</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              {getStatusBadge(document.status)}
            </Box>
          </Box>
        </Box>
        <Box display="flex" gap={1}>
          {document.status === 'draft' && (
            <>
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => navigate(`/documents/${id}/edit`)}
              >
                עריכה
              </Button>
              <Button
                variant="contained"
                startIcon={<Send />}
                onClick={handleSendForSignature}
              >
                שלח לחתימה
              </Button>
            </>
          )}
          {document.status === 'pending' && document.can_sign && (
            <Button
              variant="contained"
              startIcon={<CheckCircle />}
              onClick={handleSign}
              color="success"
            >
              חתום
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleDownload}
          >
            הורד
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Progress Card */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                התקדמות חתימות
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={1}>
                <Typography variant="h3" color="primary">
                  {signedCount}/{totalSigners}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  חותמים חתמו
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 1 }} />
            </CardContent>
          </Card>
        </Grid>

        {/* Document Info */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              פרטי המסמך
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <List>
              {document.description && (
                <ListItem>
                  <Description sx={{ mr: 2 }} color="action" />
                  <ListItemText
                    primary="תיאור"
                    secondary={document.description}
                  />
                </ListItem>
              )}

              <ListItem>
                <Person sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="נוצר על ידי"
                  secondary={document.creator?.full_name || '-'}
                />
              </ListItem>

              {document.company && (
                <ListItem>
                  <Business sx={{ mr: 2 }} color="action" />
                  <ListItemText
                    primary="חברה"
                    secondary={document.company.company_name}
                  />
                </ListItem>
              )}

              <ListItem>
                <CalendarToday sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="תאריך יצירה"
                  secondary={new Date(document.created_at).toLocaleString('he-IL')}
                />
              </ListItem>

              <ListItem>
                <CalendarToday sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="עדכון אחרון"
                  secondary={new Date(document.updated_at).toLocaleString('he-IL')}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Signers */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              חותמים ({totalSigners})
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {document.signers && document.signers.length > 0 ? (
              <List>
                {document.signers.map((signer, index) => {
                  const status = getSignerStatus(signer);
                  return (
                    <ListItem key={signer.id || index}>
                      <Chip
                        label={index + 1}
                        size="small"
                        color="primary"
                        sx={{ mr: 2 }}
                      />
                      <Person sx={{ mr: 1 }} color="action" />
                      <ListItemText
                        primary={signer.email}
                        secondary={signer.signed_at
                          ? `חתם ב-${new Date(signer.signed_at).toLocaleString('he-IL')}`
                          : status.label
                        }
                      />
                      <Chip
                        label={status.label}
                        color={status.color}
                        size="small"
                        icon={status.icon}
                      />
                    </ListItem>
                  );
                })}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                אין חותמים למסמך זה
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ open: false })}
        severity={confirmDialog.severity}
      />
    </Box>
  );
}
