/**
 * Reusable Error Alert Component
 */

import { Alert, AlertTitle, Collapse, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useState } from 'react';

export default function ErrorAlert({ error, onClose, severity = 'error' }) {
  const [open, setOpen] = useState(true);

  if (!error || !open) return null;

  const handleClose = () => {
    setOpen(false);
    if (onClose) onClose();
  };

  return (
    <Collapse in={open}>
      <Alert
        severity={severity}
        action={
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={handleClose}
          >
            <Close fontSize="inherit" />
          </IconButton>
        }
        sx={{ mb: 2 }}
      >
        <AlertTitle>
          {error.type === 'network' && 'שגיאת חיבור'}
          {error.type === 'validation' && 'שגיאת אימות'}
          {error.type === 'authentication' && 'שגיאת אימות'}
          {error.type === 'authorization' && 'שגיאת הרשאה'}
          {!error.type && 'שגיאה'}
        </AlertTitle>
        {error.message || 'אירעה שגיאה לא צפויה'}
      </Alert>
    </Collapse>
  );
}
