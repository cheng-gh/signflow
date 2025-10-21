/**
 * User List with Role-based Filtering
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Typography,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Add,
  MoreVert,
  CheckCircle,
  Block,
  Person
} from '@mui/icons-material';

import DataTable from '../Common/DataTable';
import LoadingSpinner from '../Common/LoadingSpinner';
import ConfirmDialog from '../Common/ConfirmDialog';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';
import { useAuth } from '../../contexts/AuthContext';

export default function UserList() {
  const navigate = useNavigate();
  const log = useLogger('UserList');
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      log.info('Fetching users');
      const response = await api.get('/users');
      setUsers(response.data.data.users);
      log.info(`Loaded ${response.data.data.users.length} users`);
    } catch (err) {
      log.error('Failed to fetch users:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...users];

    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }

    if (statusFilter !== 'all') {
      const isActive = statusFilter === 'active';
      filtered = filtered.filter(u => u.is_active === isActive);
    }

    setFilteredUsers(filtered);
  };

  const handleMenuOpen = (event, user) => {
    setMenuAnchor(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedUser(null);
  };

  const handleView = (user) => {
    log.action('view_user', { userId: user.id });
    navigate(`/users/${user.id}`);
  };

  const handleEdit = (user) => {
    log.action('edit_user', { userId: user.id });
    navigate(`/users/${user.id}/edit`);
    handleMenuClose();
  };

  const handleToggleStatus = (user) => {
    setConfirmDialog({
      open: true,
      title: user.is_active ? 'השעיית משתמש' : 'הפעלת משתמש',
      message: user.is_active
        ? `האם אתה בטוח שברצונך להשעות את ${user.full_name}?`
        : `האם אתה בטוח שברצונך להפעיל את ${user.full_name}?`,
      onConfirm: () => confirmToggleStatus(user),
      severity: user.is_active ? 'error' : 'success'
    });
    handleMenuClose();
  };

  const confirmToggleStatus = async (user) => {
    try {
      log.action('toggle_user_status', {
        userId: user.id,
        newStatus: !user.is_active
      });

      await api.patch(`/users/${user.id}`, {
        is_active: !user.is_active
      });

      notifications.success(
        user.is_active
          ? `${user.full_name} הושעה בהצלחה`
          : `${user.full_name} הופעל בהצלחה`
      );

      fetchUsers();
    } catch (err) {
      log.error('Failed to toggle user status:', err);
    } finally {
      setConfirmDialog({ open: false });
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      super_admin: { label: 'מנהל מערכת', color: 'error' },
      company_admin: { label: 'מנהל חברה', color: 'warning' },
      user: { label: 'משתמש', color: 'info' }
    };

    const config = roleConfig[role] || roleConfig.user;
    return <Chip label={config.label} color={config.color} size="small" />;
  };

  const columns = [
    {
      id: 'full_name',
      label: 'שם מלא',
      sortable: true,
      render: (value, row) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Person fontSize="small" color="action" />
          <Typography variant="body2">{value}</Typography>
        </Box>
      )
    },
    {
      id: 'email',
      label: 'אימייל',
      sortable: true
    },
    {
      id: 'role',
      label: 'תפקיד',
      align: 'center',
      sortable: true,
      render: (value) => getRoleBadge(value)
    },
    {
      id: 'company',
      label: 'חברה',
      sortable: false,
      render: (value, row) => row.company?.company_name || 'אין'
    },
    {
      id: 'is_active',
      label: 'סטטוס',
      align: 'center',
      sortable: true,
      render: (value) => (
        <Chip
          label={value ? 'פעיל' : 'מושעה'}
          color={value ? 'success' : 'default'}
          size="small"
          icon={value ? <CheckCircle /> : <Block />}
        />
      )
    },
    {
      id: 'last_login',
      label: 'התחברות אחרונה',
      sortable: true,
      render: (value) => value
        ? new Date(value).toLocaleDateString('he-IL')
        : 'מעולם לא'
    },
    {
      id: 'actions',
      label: '',
      align: 'center',
      sortable: false,
      render: (value, row) => (
        <IconButton
          size="small"
          onClick={(e) => handleMenuOpen(e, row)}
        >
          <MoreVert />
        </IconButton>
      )
    }
  ];

  if (loading) {
    return <LoadingSpinner fullScreen message="טוען משתמשים..." />;
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          ניהול משתמשים
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/users/new')}
        >
          משתמש חדש
        </Button>
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={3}>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>תפקיד</InputLabel>
          <Select
            value={roleFilter}
            label="תפקיד"
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <MenuItem value="all">הכל</MenuItem>
            <MenuItem value="super_admin">מנהל מערכת</MenuItem>
            <MenuItem value="company_admin">מנהל חברה</MenuItem>
            <MenuItem value="user">משתמש</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>סטטוס</InputLabel>
          <Select
            value={statusFilter}
            label="סטטוס"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">הכל</MenuItem>
            <MenuItem value="active">פעילים</MenuItem>
            <MenuItem value="inactive">מושעים</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Error Alert */}
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={filteredUsers}
        onView={handleView}
        searchable
        emptyMessage="לא נמצאו משתמשים"
      />

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleView(selectedUser)}>
          צפייה בפרטים
        </MenuItem>
        <MenuItem onClick={() => handleEdit(selectedUser)}>
          עריכה
        </MenuItem>
        <MenuItem onClick={() => handleToggleStatus(selectedUser)}>
          {selectedUser?.is_active ? 'השעיה' : 'הפעלה'}
        </MenuItem>
      </Menu>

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
