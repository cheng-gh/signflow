import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  LinearProgress,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  Divider,
  IconButton,
  alpha
} from '@mui/material'
import {
  TrendingUp,
  Business,
  People,
  Description,
  Add,
  CheckCircle,
  AccessTime,
  ArrowForward,
  Star,
  BarChart
} from '@mui/icons-material'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'
import LoadingSpinner from '../Common/LoadingSpinner'

export default function UserDashboard() {
  const navigate = useNavigate()
  const { user, getSessionInfo } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentDocs, setRecentDocs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      console.log('📊 Fetching dashboard data for user:', user?.email, 'role:', user?.role)

      // Initialize stats with defaults
      const defaultStats = {
        companies: 0,
        users: 0,
        totalDocs: 0,
        documents: []
      }

      // Fetch statistics based on role
      const promises = []

      if (user?.role === 'super_admin') {
        promises.push(
          api.get('/companies')
            .then(res => {
              const companies = res.data?.data?.companies || res.data?.companies || []
              console.log('✅ Companies fetched:', companies.length)
              return { companies: Array.isArray(companies) ? companies.length : 0 }
            })
            .catch(err => {
              console.error('❌ Failed to fetch companies:', err)
              return { companies: 0 }
            })
        )
      }

      if (user?.role === 'super_admin' || user?.role === 'company_admin') {
        promises.push(
          api.get('/users')
            .then(res => {
              const users = res.data?.data?.users || res.data?.users || []
              console.log('✅ Users fetched:', users.length)
              return { users: Array.isArray(users) ? users.length : 0 }
            })
            .catch(err => {
              console.error('❌ Failed to fetch users:', err)
              return { users: 0 }
            })
        )
      }

      promises.push(
        api.get('/documents')
          .then(res => {
            const documents = res.data?.data?.documents || res.data?.documents || []
            console.log('✅ Documents fetched:', documents.length)
            return {
              documents: Array.isArray(documents) ? documents : [],
              totalDocs: Array.isArray(documents) ? documents.length : 0
            }
          })
          .catch(err => {
            console.error('❌ Failed to fetch documents:', err)
            return { documents: [], totalDocs: 0 }
          })
      )

      const results = await Promise.all(promises)

      // Merge results with defaults
      const mergedStats = { ...defaultStats, ...results.reduce((acc, curr) => ({ ...acc, ...curr }), {}) }
      console.log('📈 Final merged stats:', mergedStats)
      setStats(mergedStats)

      // Set recent documents
      if (mergedStats.documents && Array.isArray(mergedStats.documents)) {
        setRecentDocs(mergedStats.documents.slice(0, 5))
        console.log('📄 Recent docs set:', mergedStats.documents.slice(0, 5).length)
      }

    } catch (error) {
      console.error('❌ Failed to fetch dashboard data:', error)
      // Set safe defaults
      setStats({
        companies: 0,
        users: 0,
        totalDocs: 0,
        documents: []
      })
      setRecentDocs([])
    } finally {
      setLoading(false)
      console.log('✅ Dashboard data fetch complete')
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user, fetchDashboardData])

  const getRoleDisplay = (role) => {
    const roles = {
      super_admin: 'מנהל מערכת',
      company_admin: 'מנהל חברה',
      user: 'משתמש'
    }
    return roles[role] || role
  }

  const sessionInfo = getSessionInfo()

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען נתונים..." />
  }

  const statCards = []

  if (user?.role === 'super_admin') {
    statCards.push({
      title: 'חברות',
      value: stats?.companies || 0,
      icon: Business,
      color: '#6366f1',
      bgColor: alpha('#6366f1', 0.1),
      action: () => navigate('/companies')
    })
  }

  if (user?.role === 'super_admin' || user?.role === 'company_admin') {
    statCards.push({
      title: 'משתמשים',
      value: stats?.users || 0,
      icon: People,
      color: '#ec4899',
      bgColor: alpha('#ec4899', 0.1),
      action: () => navigate('/users')
    })
  }

  statCards.push({
    title: 'מסמכים',
    value: stats?.totalDocs || 0,
    icon: Description,
    color: '#10b981',
    bgColor: alpha('#10b981', 0.1),
    action: () => navigate('/documents')
  })

  return (
    <Box>
      {/* Welcome Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 4,
          p: 4,
          mb: 4,
          color: 'white',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '1.5rem',
                fontWeight: 'bold'
              }}
            >
              {user?.full_name?.charAt(0) || 'U'}
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                שלום, {user?.full_name}! 👋
              </Typography>
              <Box display="flex" gap={1} alignItems="center">
                <Chip
                  label={getRoleDisplay(user?.role)}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 500
                  }}
                />
                {sessionInfo && (
                  <Chip
                    icon={<Star sx={{ color: 'white !important' }} />}
                    label={`${sessionInfo.daysRemaining} ימים נותרים`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 500
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
          <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 600 }}>
            ברוכים הבאים למערכת ניהול החתימות הדיגיטליות שלנו. כאן תוכלו לנהל מסמכים, לעקוב אחר תהליכי חתימה ולשתף פעולה עם הצוות שלכם.
          </Typography>
        </Box>

        {/* Decorative Elements */}
        <Box
          sx={{
            position: 'absolute',
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.1)',
            zIndex: 0
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 150,
            height: 150,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.1)',
            zIndex: 0
          }}
        />
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={4}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                position: 'relative',
                overflow: 'visible',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6
                }
              }}
              onClick={stat.action}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography color="text.secondary" variant="body2" fontWeight={500} mb={1}>
                      {stat.title}
                    </Typography>
                    <Typography variant="h3" fontWeight="bold" mb={1}>
                      {stat.value}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                      <Typography variant="caption" color="success.main" fontWeight={500}>
                        פעיל
                      </Typography>
                    </Box>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: stat.bgColor,
                      color: stat.color,
                      width: 56,
                      height: 56
                    }}
                  >
                    <stat.icon fontSize="large" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions and Recent Activity */}
      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" mb={3}>
              פעולות מהירות
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <Button
                variant="contained"
                size="large"
                startIcon={<Add />}
                onClick={() => navigate('/documents/new')}
                fullWidth
                sx={{
                  py: 1.5,
                  justifyContent: 'flex-start',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}
              >
                העלאת מסמך חדש
              </Button>

              {(user?.role === 'super_admin' || user?.role === 'company_admin') && (
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<People />}
                  onClick={() => navigate('/users/new')}
                  fullWidth
                  sx={{ py: 1.5, justifyContent: 'flex-start' }}
                >
                  הוספת משתמש חדש
                </Button>
              )}

              {user?.role === 'super_admin' && (
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<Business />}
                  onClick={() => navigate('/companies/new')}
                  fullWidth
                  sx={{ py: 1.5, justifyContent: 'flex-start' }}
                >
                  הוספת חברה חדשה
                </Button>
              )}

              <Button
                variant="outlined"
                size="large"
                startIcon={<BarChart />}
                onClick={() => navigate('/documents')}
                fullWidth
                sx={{ py: 1.5, justifyContent: 'flex-start' }}
              >
                צפייה בכל המסמכים
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Documents */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight="bold">
                מסמכים אחרונים
              </Typography>
              <IconButton
                size="small"
                onClick={() => navigate('/documents')}
                sx={{
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  '&:hover': { bgcolor: 'primary.main' }
                }}
              >
                <ArrowForward fontSize="small" />
              </IconButton>
            </Box>

            {recentDocs.length === 0 ? (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                py={6}
              >
                <Description sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                <Typography color="text.secondary" align="center">
                  אין מסמכים עדיין
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => navigate('/documents/new')}
                  sx={{ mt: 2 }}
                >
                  העלאת מסמך ראשון
                </Button>
              </Box>
            ) : (
              <List>
                {recentDocs.map((doc, index) => (
                  <Box key={doc.id}>
                    <ListItem
                      component={ListItemButton}
                      onClick={() => navigate(`/documents/${doc.id}`)}
                      sx={{
                        borderRadius: 2,
                        mb: 1,
                        '&:hover': {
                          bgcolor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <Description />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={doc.title || doc.filename || 'מסמך ללא שם'}
                        secondary={
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <AccessTime sx={{ fontSize: 14 }} />
                            <Typography variant="caption">
                              {new Date(doc.created_at).toLocaleDateString('he-IL')}
                            </Typography>
                            {doc.status && (
                              <Chip
                                label={doc.status}
                                size="small"
                                color={doc.status === 'completed' ? 'success' : 'warning'}
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                            )}
                          </Box>
                        }
                      />
                      <ArrowForward color="action" />
                    </ListItem>
                    {index < recentDocs.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
