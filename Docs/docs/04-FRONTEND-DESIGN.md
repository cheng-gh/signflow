# SignFlow - Frontend Design Document

## 🎨 Design System

### Technology Stack
- **Framework:** React 18+ with Vite
- **UI Library:** Material-UI (MUI) v5
- **Routing:** React Router v6
- **State:** React Context API + Hooks
- **HTTP Client:** Axios
- **i18n:** react-i18next
- **Forms:** React Hook Form + Yup validation
- **File Upload:** react-dropzone
- **PDF Viewer:** react-pdf
- **Signature:** react-signature-canvas
- **Date/Time:** date-fns

---

## 🎨 Design Tokens

### Colors

```javascript
// theme/colors.js
export const colors = {
  primary: {
    main: '#1976d2',      // Blue - Professional
    light: '#42a5f5',
    dark: '#1565c0',
    contrastText: '#ffffff'
  },
  secondary: {
    main: '#2e7d32',      // Green - Success/Signed
    light: '#4caf50',
    dark: '#1b5e20',
    contrastText: '#ffffff'
  },
  error: {
    main: '#d32f2f',      // Red - Errors
    light: '#ef5350',
    dark: '#c62828'
  },
  warning: {
    main: '#f57c00',      // Orange - Warnings
    light: '#ff9800',
    dark: '#e65100'
  },
  info: {
    main: '#0288d1',
    light: '#03a9f4',
    dark: '#01579b'
  },
  success: {
    main: '#2e7d32',
    light: '#4caf50',
    dark: '#1b5e20'
  },
  grey: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121'
  },
  background: {
    default: '#f5f5f5',
    paper: '#ffffff'
  }
};
```

### Typography

```javascript
// theme/typography.js
export const typography = {
  hebrew: {
    fontFamily: '"Rubik", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
      lineHeight: 1.2
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
      lineHeight: 1.3
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
      lineHeight: 1.4
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
      lineHeight: 1.4
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      lineHeight: 1.5
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.6
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43
    }
  },
  english: {
    fontFamily: '"Roboto", "Arial", sans-serif',
    // Same sizes as Hebrew
  }
};
```

### Spacing

```javascript
// theme/spacing.js
export const spacing = {
  xs: 4,   // 4px
  sm: 8,   // 8px
  md: 16,  // 16px
  lg: 24,  // 24px
  xl: 32,  // 32px
  xxl: 48  // 48px
};
```

### Breakpoints

```javascript
// theme/breakpoints.js
export const breakpoints = {
  xs: 0,      // Mobile
  sm: 600,    // Tablet
  md: 960,    // Desktop
  lg: 1280,   // Large Desktop
  xl: 1920    // Extra Large
};
```

---

## 📱 Responsive Layout

### Mobile First Approach

```jsx
// Example responsive component
<Box
  sx={{
    padding: { xs: 2, sm: 3, md: 4 },
    margin: { xs: 1, sm: 2, md: 3 }
  }}
>
  <Typography
    variant="h4"
    sx={{
      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }
    }}
  >
    Responsive Title
  </Typography>
</Box>
```

### Layout Structure

```
┌─────────────────────────────────────────┐
│             Navbar / AppBar             │
├──────────┬──────────────────────────────┤
│          │                              │
│ Sidebar  │        Main Content          │
│ (Desktop │                              │
│  only)   │                              │
│          │                              │
│          │                              │
└──────────┴──────────────────────────────┘

Mobile:
┌─────────────────────────────────────────┐
│        AppBar with Menu Icon            │
├─────────────────────────────────────────┤
│                                         │
│          Main Content                   │
│                                         │
│                                         │
└─────────────────────────────────────────┘
│  Bottom Navigation (optional)           │
└─────────────────────────────────────────┘
```

---

## 🧩 Component Architecture

### Core Components

#### 1. Layout Components

**AppLayout.jsx**
```jsx
import { Box, Container } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const AppLayout = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Navbar />
      <Sidebar />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Container maxWidth="xl">
          {children}
        </Container>
      </Box>
    </Box>
  );
};
```

**Navbar.jsx**
```jsx
import { 
  AppBar, Toolbar, Typography, IconButton,
  Menu, MenuItem, Avatar, Box 
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  Language, 
  AccountCircle 
} from '@mui/icons-material';

const Navbar = () => {
  return (
    <AppBar position="fixed">
      <Toolbar>
        <IconButton edge="start" color="inherit">
          <MenuIcon />
        </IconButton>
        
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          SignFlow
        </Typography>
        
        {/* Language Switcher */}
        <IconButton color="inherit">
          <Language />
        </IconButton>
        
        {/* User Menu */}
        <IconButton color="inherit">
          <AccountCircle />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};
```

**Sidebar.jsx**
```jsx
import {
  Drawer, List, ListItem, ListItemIcon,
  ListItemText, Divider
} from '@mui/material';
import {
  Dashboard, Description, People,
  Business, Assessment, Settings
} from '@mui/icons-material';

const Sidebar = () => {
  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/' },
    { text: 'Documents', icon: <Description />, path: '/documents' },
    { text: 'Users', icon: <People />, path: '/users', adminOnly: true },
    { text: 'Companies', icon: <Business />, path: '/companies', superAdminOnly: true },
    { text: 'Reports', icon: <Assessment />, path: '/reports' },
    { text: 'Settings', icon: <Settings />, path: '/settings' }
  ];
  
  return (
    <Drawer variant="permanent" sx={{ width: 240 }}>
      <List>
        {menuItems.map((item) => (
          <ListItem button key={item.text}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};
```

---

#### 2. Authentication Components

**Login.jsx**
```jsx
import { useState } from 'react';
import {
  Container, Paper, TextField, Button,
  Typography, Box, Alert
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

const Login = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(formData.email, formData.password);
      // Navigate to dashboard
    } catch (err) {
      setError(err.response?.data?.error?.message || t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          {t('auth.login')}
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label={t('auth.email')}
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({
              ...formData,
              email: e.target.value
            })}
            required
          />
          
          <TextField
            fullWidth
            margin="normal"
            label={t('auth.password')}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({
              ...formData,
              password: e.target.value
            })}
            required
          />
          
          <Button
            fullWidth
            variant="contained"
            type="submit"
            disabled={loading}
            sx={{ mt: 3 }}
          >
            {loading ? t('common.loading') : t('auth.login')}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};
```

---

#### 3. Dashboard Components

**SuperAdminDashboard.jsx**
```jsx
import {
  Grid, Card, CardContent, Typography,
  Box, Button
} from '@mui/material';
import {
  Business, People, Description, TrendingUp
} from '@mui/icons-material';

const SuperAdminDashboard = () => {
  const stats = {
    totalCompanies: 23,
    activeCompanies: 20,
    totalUsers: 115,
    totalDocuments: 2345
  };
  
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Super Admin Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Companies Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Companies
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalCompanies}
                  </Typography>
                </Box>
                <Business color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Active Companies */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active Companies
                  </Typography>
                  <Typography variant="h4">
                    {stats.activeCompanies}
                  </Typography>
                </Box>
                <TrendingUp color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Total Users */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Users
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalUsers}
                  </Typography>
                </Box>
                <People color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Total Documents */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Documents
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalDocuments}
                  </Typography>
                </Box>
                <Description color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
```

**UserDashboard.jsx**
```jsx
import {
  Grid, Card, CardContent, Typography,
  Box, Button, List, ListItem, Chip
} from '@mui/material';
import { Add, Description } from '@mui/icons-material';

const UserDashboard = () => {
  const recentDocuments = [
    {
      id: 1,
      name: 'Real Estate Contract',
      status: 'partially_signed',
      signers: { total: 2, signed: 1 },
      created_at: '2024-10-15'
    }
  ];
  
  return (
    <Box>
      <Box display="flex" justifyContent="space-between" mb={3}>
        <Typography variant="h4">
          My Documents
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          href="/documents/upload"
        >
          Upload Document
        </Button>
      </Box>
      
      {/* Stats Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Total Documents
              </Typography>
              <Typography variant="h4">45</Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Pending Signatures
              </Typography>
              <Typography variant="h4" color="warning.main">
                5
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Completed
              </Typography>
              <Typography variant="h4" color="success.main">
                40
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Recent Documents */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Documents
          </Typography>
          
          <List>
            {recentDocuments.map(doc => (
              <ListItem key={doc.id}>
                <Box display="flex" width="100%" alignItems="center">
                  <Description color="action" sx={{ mr: 2 }} />
                  <Box flexGrow={1}>
                    <Typography variant="body1">
                      {doc.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {doc.signers.signed}/{doc.signers.total} signed
                    </Typography>
                  </Box>
                  <Chip
                    label={doc.status}
                    color={
                      doc.status === 'fully_signed' ? 'success' :
                      doc.status === 'partially_signed' ? 'warning' :
                      'default'
                    }
                    size="small"
                  />
                </Box>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};
```

---

#### 4. Document Components

**DocumentUpload.jsx**
```jsx
import { useState } from 'react';
import {
  Container, Paper, Typography, Box,
  Button, TextField, Alert
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

const DocumentUpload = () => {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    document_name: '',
    document_type: '',
    description: ''
  });
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.oasis.opendocument.text': ['.odt']
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      setFile(acceptedFiles[0]);
      // Auto-fill document name from filename
      if (acceptedFiles[0]) {
        setMetadata({
          ...metadata,
          document_name: acceptedFiles[0].name.replace(/\.[^/.]+$/, "")
        });
      }
    }
  });
  
  const handleUpload = async () => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_name', metadata.document_name);
    formData.append('document_type', metadata.document_type);
    formData.append('description', metadata.description);
    
    try {
      // Call API to upload
      // Navigate to document detail page
    } catch (error) {
      console.error(error);
    }
  };
  
  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Upload Document
        </Typography>
        
        {/* Dropzone */}
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'grey.300',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragActive ? 'action.hover' : 'background.paper',
            mb: 3
          }}
        >
          <input {...getInputProps()} />
          <CloudUpload sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
          <Typography>
            {isDragActive
              ? 'Drop the file here'
              : 'Drag & drop a file here, or click to select'}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Supported: PDF, Word (.docx, .doc), OpenOffice (.odt)
          </Typography>
        </Box>
        
        {file && (
          <Alert severity="success" sx={{ mb: 3 }}>
            File selected: {file.name}
          </Alert>
        )}
        
        {/* Metadata Form */}
        <TextField
          fullWidth
          label="Document Name"
          value={metadata.document_name}
          onChange={(e) => setMetadata({
            ...metadata,
            document_name: e.target.value
          })}
          margin="normal"
          required
        />
        
        <TextField
          fullWidth
          label="Document Type"
          value={metadata.document_type}
          onChange={(e) => setMetadata({
            ...metadata,
            document_type: e.target.value
          })}
          margin="normal"
          placeholder="e.g., Real Estate Contract"
        />
        
        <TextField
          fullWidth
          label="Description"
          value={metadata.description}
          onChange={(e) => setMetadata({
            ...metadata,
            description: e.target.value
          })}
          margin="normal"
          multiline
          rows={3}
        />
        
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!file || !metadata.document_name}
          onClick={handleUpload}
          sx={{ mt: 3 }}
        >
          Upload & Continue
        </Button>
      </Paper>
    </Container>
  );
};
```

**SignerForm.jsx**
```jsx
import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Button
} from '@mui/material';

const SignerForm = ({ open, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    signer_name: '',
    signer_email: '',
    signer_phone: '',
    signing_order: 1
  });
  
  const handleSubmit = () => {
    onAdd(formData);
    onClose();
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Signer</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Full Name"
          value={formData.signer_name}
          onChange={(e) => setFormData({
            ...formData,
            signer_name: e.target.value
          })}
          margin="normal"
          required
        />
        
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={formData.signer_email}
          onChange={(e) => setFormData({
            ...formData,
            signer_email: e.target.value
          })}
          margin="normal"
          required
        />
        
        <TextField
          fullWidth
          label="Phone"
          value={formData.signer_phone}
          onChange={(e) => setFormData({
            ...formData,
            signer_phone: e.target.value
          })}
          margin="normal"
        />
        
        <TextField
          fullWidth
          label="Signing Order"
          type="number"
          value={formData.signing_order}
          onChange={(e) => setFormData({
            ...formData,
            signing_order: parseInt(e.target.value)
          })}
          margin="normal"
        />
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          Add Signer
        </Button>
      </DialogActions>
    </Dialog>
  );
};
```

---

#### 5. Signing Components

**SigningPage.jsx**
```jsx
import { useState, useEffect, useRef } from 'react';
import {
  Container, Paper, Typography, Box,
  Button, TextField, Checkbox,
  FormControlLabel, Alert
} from '@mui/material';
import SignatureCanvas from 'react-signature-canvas';
import { Document, Page, pdfjs } from 'react-pdf';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const SigningPage = () => {
  const [signingData, setSigningData] = useState(null);
  const [signerInfo, setSignerInfo] = useState({
    signer_name: '',
    terms_accepted: false
  });
  const [pdfUrl, setPdfUrl] = useState('');
  const signatureRef = useRef(null);
  
  useEffect(() => {
    // Load signing data from API using token from URL
    const token = window.location.pathname.split('/').pop();
    // Fetch data...
  }, []);
  
  const handleSign = async () => {
    if (signatureRef.current.isEmpty()) {
      alert('Please provide your signature');
      return;
    }
    
    const signatureImage = signatureRef.current.toDataURL();
    
    try {
      // Submit signature to API
      // Show success message
    } catch (error) {
      console.error(error);
    }
  };
  
  const clearSignature = () => {
    signatureRef.current.clear();
  };
  
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Document Signature
        </Typography>
        
        {/* Document Info */}
        <Alert severity="info" sx={{ mb: 3 }}>
          You are signing: <strong>{signingData?.document?.name}</strong>
          <br />
          Sent by: <strong>{signingData?.document?.created_by}</strong>
        </Alert>
        
        {/* PDF Viewer */}
        <Box sx={{ mb: 4, border: 1, borderColor: 'grey.300' }}>
          <Document file={pdfUrl}>
            <Page pageNumber={1} width={800} />
          </Document>
        </Box>
        
        {/* Signer Information */}
        <Typography variant="h6" gutterBottom>
          Your Information
        </Typography>
        
        <TextField
          fullWidth
          label="Full Name"
          value={signerInfo.signer_name}
          onChange={(e) => setSignerInfo({
            ...signerInfo,
            signer_name: e.target.value
          })}
          margin="normal"
          required
        />
        
        {/* Signature Pad */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Signature
          </Typography>
          
          <Box
            sx={{
              border: 2,
              borderColor: 'grey.300',
              borderRadius: 1,
              bgcolor: 'white'
            }}
          >
            <SignatureCanvas
              ref={signatureRef}
              canvasProps={{
                width: 600,
                height: 200,
                className: 'signature-canvas'
              }}
            />
          </Box>
          
          <Button
            onClick={clearSignature}
            size="small"
            sx={{ mt: 1 }}
          >
            Clear Signature
          </Button>
        </Box>
        
        {/* Terms Acceptance */}
        <FormControlLabel
          control={
            <Checkbox
              checked={signerInfo.terms_accepted}
              onChange={(e) => setSignerInfo({
                ...signerInfo,
                terms_accepted: e.target.checked
              })}
            />
          }
          label="I agree to sign this document electronically"
          sx={{ mt: 2 }}
        />
        
        {/* Submit Button */}
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleSign}
          disabled={
            !signerInfo.signer_name ||
            !signerInfo.terms_accepted ||
            (signatureRef.current && signatureRef.current.isEmpty())
          }
          sx={{ mt: 3 }}
        >
          Sign Document
        </Button>
      </Paper>
    </Container>
  );
};
```

---

## 🌐 Internationalization (i18n)

### Configuration

```javascript
// i18n/config.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import he from './locales/he.json';
import en from './locales/en.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      he: { translation: he },
      en: { translation: en }
    },
    lng: 'he', // Default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

### Translation Files

**he.json**
```json
{
  "auth": {
    "login": "התחברות",
    "logout": "התנתקות",
    "email": "דואר אלקטרוני",
    "password": "סיסמה",
    "loginFailed": "התחברות נכשלה"
  },
  "documents": {
    "upload": "העלאת מסמך",
    "send": "שליחה לחתימה",
    "status": "סטטוס",
    "draft": "טיוטה",
    "sent": "נשלח",
    "signed": "נחתם"
  },
  "common": {
    "save": "שמור",
    "cancel": "ביטול",
    "delete": "מחק",
    "edit": "ערוך",
    "loading": "טוען..."
  }
}
```

**en.json**
```json
{
  "auth": {
    "login": "Login",
    "logout": "Logout",
    "email": "Email",
    "password": "Password",
    "loginFailed": "Login failed"
  },
  "documents": {
    "upload": "Upload Document",
    "send": "Send for Signing",
    "status": "Status",
    "draft": "Draft",
    "sent": "Sent",
    "signed": "Signed"
  },
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "loading": "Loading..."
  }
}
```

### Usage in Components

```jsx
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t, i18n } = useTranslation();
  
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    // Also update theme direction
    document.dir = lang === 'he' ? 'rtl' : 'ltr';
  };
  
  return (
    <div>
      <h1>{t('auth.login')}</h1>
      <Button onClick={() => changeLanguage('he')}>עברית</Button>
      <Button onClick={() => changeLanguage('en')}>English</Button>
    </div>
  );
};
```

---

## 📱 Mobile Optimization

### Responsive Signature Pad

```jsx
// Make signature pad responsive
<SignatureCanvas
  ref={signatureRef}
  canvasProps={{
    width: window.innerWidth < 600 ? window.innerWidth - 40 : 600,
    height: 200,
    style: { touchAction: 'none' } // Prevent scrolling while signing
  }}
/>
```

### Touch-Friendly UI

```jsx
// Larger touch targets on mobile
<Button
  sx={{
    minHeight: { xs: 48, sm: 36 }, // Larger on mobile
    fontSize: { xs: '1rem', sm: '0.875rem' }
  }}
>
  Click Me
</Button>
```

---

**Document Version:** 1.0  
**Last Updated:** 2024-10-17
