# SignFlow - Component & Route Reference

Quick reference guide for all components and routes in the SignFlow application.

---

## 📁 Component Directory

### Common Components (5)
| Component | Path | Purpose |
|-----------|------|---------|
| ErrorBoundary | `Common/ErrorBoundary.jsx` | Catch React errors |
| ErrorAlert | `Common/ErrorAlert.jsx` | Display error messages |
| LoadingSpinner | `Common/LoadingSpinner.jsx` | Loading states |
| ConfirmDialog | `Common/ConfirmDialog.jsx` | Confirmation dialogs |
| DataTable | `Common/DataTable.jsx` | Reusable data tables |

### Authentication (1)
| Component | Path | Purpose |
|-----------|------|---------|
| Login | `Auth/Login.jsx` | User authentication |

### Company Management (3)
| Component | Path | Purpose |
|-----------|------|---------|
| CompanyList | `Companies/CompanyList.jsx` | List companies |
| CompanyForm | `Companies/CompanyForm.jsx` | Create/Edit company |
| CompanyDetail | `Companies/CompanyDetail.jsx` | View company details |

### User Management (3)
| Component | Path | Purpose |
|-----------|------|---------|
| UserList | `Users/UserList.jsx` | List users |
| UserForm | `Users/UserForm.jsx` | Create/Edit user |
| UserDetail | `Users/UserDetail.jsx` | View user details |

### Document Management (3)
| Component | Path | Purpose |
|-----------|------|---------|
| DocumentList | `Documents/DocumentList.jsx` | List documents |
| DocumentForm | `Documents/DocumentForm.jsx` | Create/Edit document |
| DocumentDetail | `Documents/DocumentDetail.jsx` | View document details |

### Settings (1)
| Component | Path | Purpose |
|-----------|------|---------|
| UserSettings | `Settings/UserSettings.jsx` | User profile & settings |

### Dashboard (1)
| Component | Path | Purpose |
|-----------|------|---------|
| UserDashboard | `Dashboard/UserDashboard.jsx` | Main dashboard |

**Total Components: 17**

---

## 🛣️ Route Map

### Public Routes
| Path | Component | Description |
|------|-----------|-------------|
| `/login` | Login | User authentication |

### Protected Routes - Dashboard
| Path | Component | Description |
|------|-----------|-------------|
| `/` | UserDashboard | Main dashboard |

### Protected Routes - Companies
| Path | Component | Description |
|------|-----------|-------------|
| `/companies` | CompanyList | List all companies |
| `/companies/new` | CompanyForm | Create new company |
| `/companies/:id` | CompanyDetail | View company details |
| `/companies/:id/edit` | CompanyForm | Edit company |

### Protected Routes - Users
| Path | Component | Description |
|------|-----------|-------------|
| `/users` | UserList | List all users |
| `/users/new` | UserForm | Create new user |
| `/users/:id` | UserDetail | View user details |
| `/users/:id/edit` | UserForm | Edit user |

### Protected Routes - Documents
| Path | Component | Description |
|------|-----------|-------------|
| `/documents` | DocumentList | List all documents |
| `/documents/new` | DocumentForm | Create new document |
| `/documents/:id` | DocumentDetail | View document details |
| `/documents/:id/edit` | DocumentForm | Edit document |

### Protected Routes - Settings
| Path | Component | Description |
|------|-----------|-------------|
| `/settings` | UserSettings | User profile & settings |

**Total Routes: 18**

---

## 📦 Utilities & Hooks

### Utilities (3)
| Utility | Path | Purpose |
|---------|------|---------|
| errorHandler | `utils/errorHandler.js` | Centralized error handling |
| logger | `utils/logger.js` | Logging system |
| notifications | `utils/notifications.js` | Toast notifications |

### Hooks (1)
| Hook | Path | Purpose |
|------|------|---------|
| useLogger | `hooks/useLogger.js` | Component-level logging |

### Services (1)
| Service | Path | Purpose |
|---------|------|---------|
| api | `services/api.js` | API client with interceptors |

---

## 🎨 Component Features Matrix

### CRUD Components
| Component | List | Create | View | Edit | Delete | Search | Filter | Sort |
|-----------|------|--------|------|------|--------|--------|--------|------|
| Company | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| User | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Document | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Form Components
| Component | Validation | File Upload | Multi-Select | Conditional Fields |
|-----------|------------|-------------|--------------|-------------------|
| CompanyForm | ✅ | ❌ | ❌ | ❌ |
| UserForm | ✅ | ❌ | ❌ | ✅ (company) |
| DocumentForm | ✅ | ✅ | ❌ | ❌ |
| Login | ✅ | ❌ | ❌ | ❌ |
| UserSettings | ✅ | ❌ | ❌ | ❌ |

### Detail Components
| Component | Statistics | Related Data | Actions | Status |
|-----------|-----------|--------------|---------|--------|
| CompanyDetail | ✅ | ✅ (Users) | ✅ | ✅ |
| UserDetail | ✅ | ✅ (Docs) | ✅ | ✅ |
| DocumentDetail | ✅ | ✅ (Signers) | ✅ | ✅ |

---

## 🔐 Route Protection

All routes except `/login` require authentication:
- Protected by `ProtectedRoute` component
- Auto-redirect to `/login` if not authenticated
- Token-based authentication via `AuthContext`

---

## 📱 Navigation Flow

```
Login → Dashboard → [Companies | Users | Documents | Settings]
          ↓
    List View → [Create | View Details | Edit]
          ↓
    Detail View → [Edit | Actions]
```

---

## 🎯 Quick Access

### Creating New Items
- New Company: `/companies/new`
- New User: `/users/new`
- New Document: `/documents/new`

### Viewing Lists
- All Companies: `/companies`
- All Users: `/users`
- All Documents: `/documents`

### User Actions
- Profile Settings: `/settings`
- Logout: Via menu
- Dashboard: `/`

---

## 🔧 Component Dependencies

### Common Dependencies (All Components)
- React
- Material-UI (@mui/material)
- React Router (react-router-dom)

### Utility Dependencies
- errorHandler - Used by all form components
- logger - Used by all components via useLogger hook
- notifications - Used for user feedback
- api - Used for all API calls

### Context Dependencies
- AuthContext - Authentication state
- ThemeProvider - Material-UI theming

---

## 📊 Component Size Estimates

| Component | Lines | Complexity |
|-----------|-------|------------|
| CompanyList | ~250 | Medium |
| CompanyForm | ~320 | Medium |
| CompanyDetail | ~250 | Medium |
| UserList | ~320 | High |
| UserForm | ~400 | High |
| UserDetail | ~300 | Medium |
| DocumentList | ~350 | High |
| DocumentForm | ~400 | High |
| DocumentDetail | ~350 | High |
| UserSettings | ~400 | Medium |
| Login | ~200 | Low |

**Total: ~3,540 lines across main components**

---

## 🚀 Usage Examples

### Navigate to Create Form
```javascript
navigate('/companies/new')
navigate('/users/new')
navigate('/documents/new')
```

### Navigate to Detail View
```javascript
navigate(`/companies/${id}`)
navigate(`/users/${id}`)
navigate(`/documents/${id}`)
```

### Navigate to Edit Form
```javascript
navigate(`/companies/${id}/edit`)
navigate(`/users/${id}/edit`)
navigate(`/documents/${id}/edit`)
```

---

**Last Updated:** October 18, 2025
**Version:** 1.1.0
