/**
 * Document List with Status Filtering and Search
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
  Description,
  CheckCircle,
  Pending,
  Cancel as CancelIcon,
  Send
} from '@mui/icons-material';

import DataTable from '../Common/DataTable';
import LoadingSpinner from '../Common/LoadingSpinner';
import ConfirmDialog from '../Common/ConfirmDialog';
import ErrorAlert from '../Common/ErrorAlert';
import api from '../../services/api';
import notifications from '../../utils/notifications';
import useLogger from '../../hooks/useLogger';
import { useAuth } from '../../contexts/AuthContext';

export default function DocumentList() {
  const navigate = useNavigate();
  const log = useLogger('DocumentList');
  const { user: currentUser } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [documents, statusFilter]);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);

    try {
      log.info('Fetching documents');
      const response = await api.get('/documents');
      setDocuments(response.data.data.documents);
      log.info(`Loaded ${response.data.data.documents.length} documents`);
    } catch (err) {
      log.error('Failed to fetch documents:', err);
      setError(err.errorDetails);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...documents];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter);
    }

    setFilteredDocuments(filtered);
  };

  const handleMenuOpen = (event, document) => {
    setMenuAnchor(event.currentTarget);
    setSelectedDocument(document);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedDocument(null);
  };

  const handleView = (document) => {
    log.action('view_document', { documentId: document.id });
    navigate(`/documents/${document.id}`);
  };

  const handleEdit = (document) => {
    if (document.status !== 'draft') {
      notifications.warning('ניתן לערוך רק מסמכים בטיוטה');
      return;
    }
    log.action('edit_document', { documentId: document.id });
    navigate(`/documents/${document.id}/edit`);
    handleMenuClose();
  };

  const handleSendForSignature = (document) => {
    setConfirmDialog({
      open: true,
      title: 'שליחה לחתימה',
      message: `האם אתה בטוח שברצונך לשלוח את "${document.title}" לחתימה?`,
      onConfirm: () => confirmSendForSignature(document),
      severity: 'info'
    });
    handleMenuClose();
  };

  const confirmSendForSignature = async (document) => {
    try {
      log.action('send_for_signature', { documentId: document.id });

      await api.post(`/documents/${document.id}/send`);
      notifications.success(`"${document.title}" נשלח לחתימה בהצלחה`);
      fetchDocuments();
    } catch (err) {
      log.error('Failed to send document for signature:', err);
    } finally {
      setConfirmDialog({ open: false });
    }
  };

  const handleDelete = (document) => {
    setConfirmDialog({
      open: true,
      title: 'מחיקת מסמך',
      message: `האם אתה בטוח שברצונך למחוק את "${document.title}"?`,
      onConfirm: () => confirmDelete(document),
      severity: 'error'
    });
    handleMenuClose();
  };

  const confirmDelete = async (document) => {
    try {
      log.action('delete_document', { documentId: document.id });

      await api.delete(`/documents/${document.id}`);
      notifications.deleteSuccess('המסמך נמחק');
      fetchDocuments();
    } catch (err) {
      log.error('Failed to delete document:', err);
    } finally {
      setConfirmDialog({ open: false });
    }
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
        size="small"
        icon={config.icon}
      />
    );
  };

  const columns = [
    {
      id: 'title',
      label: 'כותרת',
      sortable: true,
      render: (value, row) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Description fontSize="small" color="action" />
          <Typography variant="body2">{value}</Typography>
        </Box>
      )
    },
    {
      id: 'status',
      label: 'סטטוס',
      align: 'center',
      sortable: true,
      render: (value) => getStatusBadge(value)
    },
    {
      id: 'creator',
      label: 'נוצר על ידי',
      sortable: false,
      render: (value, row) => row.creator?.full_name || '-'
    },
    {
      id: 'signers_count',
      label: 'חותמים',
      align: 'center',
      sortable: false,
      render: (value, row) => `${row.signed_count || 0}/${row.total_signers || 0}`
    },
    {
      id: 'created_at',
      label: 'תאריך יצירה',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('he-IL')
    },
    {
      id: 'updated_at',
      label: 'עדכון אחרון',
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
    return <LoadingSpinner fullScreen message="טוען מסמכים..." />;
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          ניהול מסמכים
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/documents/new')}
        >
          מסמך חדש
        </Button>
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={3}>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>סטטוס</InputLabel>
          <Select
            value={statusFilter}
            label="סטטוס"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">הכל</MenuItem>
            <MenuItem value="draft">טיוטה</MenuItem>
            <MenuItem value="pending">ממתין לחתימה</MenuItem>
            <MenuItem value="signed">נחתם</MenuItem>
            <MenuItem value="cancelled">בוטל</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Error Alert */}
      <ErrorAlert error={error} onClose={() => setError(null)} />

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={filteredDocuments}
        onView={handleView}
        searchable
        emptyMessage="לא נמצאו מסמכים"
      />

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleView(selectedDocument)}>
          צפייה בפרטים
        </MenuItem>
        {selectedDocument?.status === 'draft' && (
          <>
            <MenuItem onClick={() => handleEdit(selectedDocument)}>
              עריכה
            </MenuItem>
            <MenuItem onClick={() => handleSendForSignature(selectedDocument)}>
              שלח לחתימה
            </MenuItem>
          </>
        )}
        {(selectedDocument?.status === 'draft' ||
          selectedDocument?.creator_id === currentUser?.id) && (
          <MenuItem onClick={() => handleDelete(selectedDocument)}>
            מחיקה
          </MenuItem>
        )}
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
