import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline, Box, Typography } from '@mui/material'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import ErrorBoundary from './components/Common/ErrorBoundary'
import theme from './theme'
import Login from './components/Auth/Login'
import Layout from './components/Common/Layout'
import Dashboard from './components/Dashboard/UserDashboard'
import CompanyList from './components/Companies/CompanyList'
import CompanyForm from './components/Companies/CompanyForm'
import CompanyDetail from './components/Companies/CompanyDetail'
import UserList from './components/Users/UserList'
import UserForm from './components/Users/UserForm'
import UserDetail from './components/Users/UserDetail'
import DocumentList from './components/Documents/DocumentList'
import DocumentForm from './components/Documents/DocumentForm'
import DocumentDetail from './components/Documents/DocumentDetail'
import UserSettings from './components/Settings/UserSettings'

function ProtectedRoute({ children }) {
  const { user, loading, isInitialized } = useAuth()

  // Show loading spinner until auth is initialized
  if (!isInitialized || loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        flexDirection="column"
        gap={2}
      >
        <div className="spinner" style={{
          width: '48px',
          height: '48px',
          border: '5px solid #f3f3f3',
          borderTop: '5px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <Typography variant="body1" color="text.secondary">
          טוען...
        </Typography>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </Box>
    )
  }

  // Only navigate to login after auth is fully initialized
  if (!user) {
    console.log('🔒 No user after initialization - redirecting to login')
    return <Navigate to="/login" replace />
  }

  console.log('✅ User authenticated:', user.email)
  return children
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout><Dashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Layout><Dashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/companies"
                element={
                  <ProtectedRoute>
                    <Layout><CompanyList /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/companies/new"
                element={
                  <ProtectedRoute>
                    <Layout><CompanyForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/companies/:id"
                element={
                  <ProtectedRoute>
                    <Layout><CompanyDetail /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/companies/:id/edit"
                element={
                  <ProtectedRoute>
                    <Layout><CompanyForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute>
                    <Layout><UserList /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users/new"
                element={
                  <ProtectedRoute>
                    <Layout><UserForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users/:id"
                element={
                  <ProtectedRoute>
                    <Layout><UserDetail /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users/:id/edit"
                element={
                  <ProtectedRoute>
                    <Layout><UserForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents"
                element={
                  <ProtectedRoute>
                    <Layout><DocumentList /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents/new"
                element={
                  <ProtectedRoute>
                    <Layout><DocumentForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents/:id"
                element={
                  <ProtectedRoute>
                    <Layout><DocumentDetail /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents/:id/edit"
                element={
                  <ProtectedRoute>
                    <Layout><DocumentForm /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Layout><UserSettings /></Layout>
                  </ProtectedRoute>
                }
              />
              {/* Catch all - redirect to dashboard */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          
          {/* Global Toast Container */}
          <ToastContainer
            position="top-left"
            autoClose={4000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
