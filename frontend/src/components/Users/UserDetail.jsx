/**
 * User Detail View with Activity Statistics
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
  Avatar
} from '@mui/material';
import {
  Edit,
  ArrowBack,
  Description,
  CheckCircle,
  Block,
  Email,
  Business,
  CalendarToday,
  Person,
  Badge,
  AccessTime
} from '@mui/icons-material';

import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import useLogger from '../../hooks/useLogger';

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const log = useLogger('UserDetail');

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const fetchUserDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      log.info(`Fetching user details for ${id}`);

      const [userRes, statsRes] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/users/${id}/stats`)
      ]);

      setUser(userRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      log.error('Failed to fetch user details:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      super_admin: { label: 'מנהל מערכת', color: 'error' },
      company_admin: { label: 'מנהל חברה', color: 'warning' },
      user: { label: 'משתמש', color: 'info' }
    };

    const config = roleConfig[role] || roleConfig.user;
    return <Chip label={config.label} color={config.color} />;
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען פרטי משתמש..." />;
  }

  if (error) {
    return (
      <Box>
        <ErrorAlert error={error} />
        <Button onClick={() => navigate('/users')}>חזרה לרשימה</Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/users')}>
            <ArrowBack />
          </IconButton>
          <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
            {user.full_name.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h4">
              {user.full_name}
            </Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              {getRoleBadge(user.role)}
              <Chip
                label={user.is_active ? 'פעיל' : 'מושעה'}
                color={user.is_active ? 'success' : 'default'}
                size="small"
                icon={user.is_active ? <CheckCircle /> : <Block />}
              />
            </Box>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={() => navigate(`/users/${id}/edit`)}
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
                <Description color="primary" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.total_documents || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    מסמכים שנוצרו
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <CheckCircle color="success" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.documents_signed || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    מסמכים חתומים
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <AccessTime color="info" fontSize="large" />
                <Box>
                  <Typography variant="h4">
                    {stats?.pending_signatures || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ממתינים לחתימה
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* User Info */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              פרטי המשתמש
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <List>
              <ListItem>
                <Email sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="אימייל"
                  secondary={user.email}
                />
              </ListItem>

              <ListItem>
                <Badge sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="תפקיד"
                  secondary={getRoleBadge(user.role)}
                />
              </ListItem>

              {user.company && (
                <ListItem>
                  <Business sx={{ mr: 2 }} color="action" />
                  <ListItemText
                    primary="חברה"
                    secondary={user.company.company_name}
                  />
                </ListItem>
              )}

              <ListItem>
                <CalendarToday sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="תאריך הצטרפות"
                  secondary={new Date(user.created_at).toLocaleDateString('he-IL')}
                />
              </ListItem>

              <ListItem>
                <AccessTime sx={{ mr: 2 }} color="action" />
                <ListItemText
                  primary="התחברות אחרונה"
                  secondary={
                    user.last_login
                      ? new Date(user.last_login).toLocaleString('he-IL')
                      : 'מעולם לא התחבר'
                  }
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Recent Documents */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              מסמכים אחרונים
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {stats?.recent_documents?.length > 0 ? (
              <List>
                {stats.recent_documents.map((doc) => (
                  <ListItem key={doc.id}>
                    <ListItemText
                      primary={doc.title}
                      secondary={`${doc.status} - ${new Date(doc.created_at).toLocaleDateString('he-IL')}`}
                    />
                    <Chip
                      label={doc.status}
                      size="small"
                      color={doc.status === 'completed' ? 'success' : 'default'}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                אין מסמכים עדיין
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
