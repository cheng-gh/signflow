/**
 * Company Detail View with Statistics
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
  Tooltip
} from '@mui/material';
import {
  Edit,
  ArrowBack,
  People,
  Description,
  Storage,
  CheckCircle,
  Block,
  Email,
  Phone,
  CalendarToday
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import useLogger from '../../hooks/useLogger';

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('CompanyDetail');

  const [company, setCompany] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);

  const fetchCompanyDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      log.info(`Fetching company details for ${id}`);

      const [companyRes, statsRes] = await Promise.all([
        api.get(`/companies/${id}`),
        api.get(`/companies/${id}/stats`)
      ]);

      setCompany(companyRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      log.error('Failed to fetch company details:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען פרטי חברה..." />;
  }

  if (error) {
    return (
      <Box>
        <ErrorAlert error={error} />
        <Button onClick={() => navigate('/companies')}>חזרה לרשימה</Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/companies')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4">
            {company.company_name}
          </Typography>
          <Chip
            label={company.is_active ? 'פעיל' : 'מושעה'}
            color={company.is_active ? 'success' : 'default'}
            icon={company.is_active ? <CheckCircle /> : <Block />}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={() => navigate(`/companies/${id}/edit`)}
        >
          עריכה
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <People color="primary" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.total_users || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    משתמשים פעילים
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                מתוך {company.max_users} מקסימום
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Description color="secondary" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.total_documents || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    מסמכים החודש
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                מתוך {company.max_documents_per_month} מכסה
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Storage color="info" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.storage_used_gb?.toFixed(2) || 0} GB
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    אחסון בשימוש
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                מתוך {company.storage_limit_gb} GB
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Company Info */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              פרטי החברה
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <List>
              <ListItem>
                <Email sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="אימייל"
                  secondary={company.contact_email}
                />
              </ListItem>

              <ListItem>
                <Phone sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="טלפון"
                  secondary={company.contact_phone || 'לא הוזן'}
                />
              </ListItem>

              <ListItem>
                <CalendarToday sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="תאריך הקמה"
                  secondary={new Date(company.created_at).toLocaleDateString('he-IL')}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Recent Users */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              משתמשים אחרונים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {stats?.recent_users?.length > 0 ? (
              <List>
                {stats.recent_users.map((user) => (
                  <ListItem key={user.id}>
                    <ListItemText
                      primary={user.full_name}
                      secondary={user.email}
                    />
                    <Chip label={user.role} size="small" />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                אין משתמשים עדיין
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
