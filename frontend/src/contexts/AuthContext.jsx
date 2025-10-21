import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext()

// Token expiration: 30 days in milliseconds
const TOKEN_EXPIRATION_DAYS = 30
const TOKEN_EXPIRATION_MS = TOKEN_EXPIRATION_DAYS * 24 * 60 * 60 * 1000

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)

  const clearSession = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('loginTime')
    localStorage.removeItem('rememberMe')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  useEffect(() => {
    const checkAndRestoreSession = async () => {
      try {
        const token = localStorage.getItem('token')
        const loginTime = localStorage.getItem('loginTime')

        if (!token) {
          setLoading(false)
          return
        }

        // Check if token has expired (30 days)
        if (loginTime) {
          const now = new Date().getTime()
          const loginTimestamp = parseInt(loginTime, 10)
          const elapsed = now - loginTimestamp

          if (elapsed > TOKEN_EXPIRATION_MS) {
            clearSession()
            setLoading(false)
            return
          }
        }

        // Set the Authorization header before making the request
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`

        // Fetch current user
        const response = await api.get('/auth/me')
        
        // Handle different response structures
        const userData = response.data.data || response.data
        
        if (!userData || !userData.email) {
          throw new Error('Invalid user data received')
        }

        setUser(userData)

        // Update login time on successful fetch to extend session
        localStorage.setItem('loginTime', new Date().getTime().toString())
      } catch (error) {
        // Only clear session if it's a real auth error, not a network error
        if (error.response?.status === 401 || error.response?.status === 403) {
          clearSession()
        } else {
          // Keep the token but clear the user state
          setUser(null)
        }
      } finally {
        setLoading(false)
        setIsInitialized(true)
      }
    }

    checkAndRestoreSession()
  }, [])

  const login = async (email, password, rememberMe = true) => {
    // Use URLSearchParams for proper application/x-www-form-urlencoded encoding
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)
    
    const response = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })
    
    // Check if we got the expected data structure
    if (!response.data?.data) {
      throw new Error('Invalid response from server')
    }
    
    const { access_token, user: userData } = response.data.data
    
    if (!access_token || !userData) {
      throw new Error('Invalid login response')
    }

    // Store token and login time
    const now = new Date().getTime()
    localStorage.setItem('token', access_token)
    localStorage.setItem('loginTime', now.toString())
    localStorage.setItem('rememberMe', rememberMe.toString())

    // Set the authorization header for subsequent requests
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
    
    // Small delay to ensure localStorage is fully written
    await new Promise(resolve => setTimeout(resolve, 100))
    try {
      const debugResponse = await api.get('/auth/debug-headers')
      console.log('📋 Backend received headers:', debugResponse.data)
      
      if (!debugResponse.data.data.authorization) {
        console.error('❌ CRITICAL: Backend did NOT receive Authorization header!')
      } else if (!debugResponse.data.data.has_bearer) {
        console.error('❌ CRITICAL: Authorization header exists but missing Bearer prefix!')
      } else {
        console.log('✅ Authorization header correctly received by backend')
      }
    } catch (debugError) {
      console.error('❌ Debug headers check failed:', debugError)
    }
    
    // Test: Make a test request to verify auth works
    console.log('🧪 Testing if token works with /auth/me...')
    try {
      const testResponse = await api.get('/auth/me')
      console.log('✅ Token test successful!', testResponse.data)
    } catch (testError) {
      console.error('❌ Token test failed:', testError.response?.status, testError.message)
      console.error('Error details:', testError.response?.data)
    }
    
    // Set user state
    setUser(userData)
    setIsInitialized(true)

    return userData
  }

  const logout = () => {
    clearSession()
  }

  const getSessionInfo = () => {
    const loginTime = localStorage.getItem('loginTime')
    if (!loginTime) return null

    const loginTimestamp = parseInt(loginTime, 10)
    const now = new Date().getTime()
    const elapsed = now - loginTimestamp
    const remaining = TOKEN_EXPIRATION_MS - elapsed
    const daysRemaining = Math.floor(remaining / (24 * 60 * 60 * 1000))

    return {
      loginDate: new Date(loginTimestamp),
      daysRemaining,
      expiresAt: new Date(loginTimestamp + TOKEN_EXPIRATION_MS)
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      loading,
      isInitialized,
      getSessionInfo
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
