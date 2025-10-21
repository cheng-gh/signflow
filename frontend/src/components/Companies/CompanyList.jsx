/**
 * Company List with Search, Filter, and Pagination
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
  MenuItem
} from '@mui/material';
import {
  Add,
  MoreVert,
  Business,
  Block,
  CheckCircle
} from '@mui/icons-material';

import DataTable from '../Common/DataTable';
import LoadingSpinner from '../Common/LoadingSpinner';
import ConfirmDialog from '../Common/ConfirmDialog';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';

export default function CompanyList() {
  const navigate = useNavigate();
  const log = useLogger('CompanyList');

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    
    try {
      log.info('Fetching companies');
      const response = await api.get('/companies');
      setCompanies(response.data.data.companies);
      log.info(`Loaded ${response.data.data.companies.length} companies`);
    } catch (err) {
      log.error('Failed to fetch companies:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event, company) => {
    setMenuAnchor(event.currentTarget);
    setSelectedCompany(company);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedCompany(null);
  };

  const handleView = (company) => {
    log.action('view_company', { companyId: company.id });
    navigate(`/companies/${company.id}`);
  };

  const handleEdit = (company) => {
    log.action('edit_company', { companyId: company.id });
    navigate(`/companies/${company.id}/edit`);
    handleMenuClose();
  };

  const handleToggleStatus = (company) => {
    setConfirmDialog({
      open: true,
      title: company.is_active ? 'השעיית חברה' : 'הפעלת חברה',
      message: company.is_active
        ? `האם אתה בטוח שברצונך להשעות את ${company.company_name}?`
        : `האם אתה בטוח שברצונך להפעיל את ${company.company_name}?`,
      onConfirm: () => confirmToggleStatus(company),
      severity: company.is_active ? 'error' : 'success'
    });
    handleMenuClose();
  };

  const confirmToggleStatus = async (company) => {
    try {
      log.action('toggle_company_status', { 
        companyId: company.id, 
        newStatus: !company.is_active 
      });

      await api.patch(`/companies/${company.id}`, {
        is_active: !company.is_active
      });

      notifications.success(
        company.is_active
          ? `${company.company_name} הושעתה בהצלחה`
          : `${company.company_name} הופעלה בהצלחה`
      );

      fetchCompanies();
    } catch (err) {
      log.error('Failed to toggle company status:', err);
    } finally {
      setConfirmDialog({ open: false });
    }
  };

  const columns = [
    {
      id: 'company_name',
      label: 'שם החברה',
      sortable: true,
      render: (value, row) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Business fontSize="small" color="action" />
          <Typography variant="body2">{value}</Typography>
        </Box>
      )
    },
    {
      id: 'contact_email',
      label: 'אימייל ליצירת קשר',
      sortable: true
    },
    {
      id: 'contact_phone',
      label: 'טלפון',
      sortable: false
    },
    {
      id: 'max_users',
      label: 'מקס משתמשים',
      align: 'center',
      sortable: true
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
      id: 'created_at',
      label: 'תאריך הקמה',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('he-IL')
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
    return <LoadingSpinner fullScreen message="טוען חברות..." />;
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          ניהול חברות
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/companies/new')}
        >
          חברה חדשה
        </Button>
      </Box>

      {/* Error Alert */}
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={companies}
        onView={handleView}
        searchable
        emptyMessage="לא נמצאו חברות"
      />

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleView(selectedCompany)}>
          צפייה בפרטים
        </MenuItem>
        <MenuItem onClick={() => handleEdit(selectedCompany)}>
          עריכה
        </MenuItem>
        <MenuItem onClick={() => handleToggleStatus(selectedCompany)}>
          {selectedCompany?.is_active ? 'השעיה' : 'הפעלה'}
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
