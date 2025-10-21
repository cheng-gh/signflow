/**
 * Centralized Error Handler
 * Handles API errors, network errors, and validation errors
 */

import { toast } from 'react-toastify';
import logger from './logger';

class ErrorHandler {
  /**
   * Handle API errors
   * @param {Error} error - The error object
   * @param {string} context - Where the error occurred
   * @param {boolean} showToast - Whether to show toast notification
   */
  handleError(error, context = 'Unknown', showToast = true) {
    // Log the error
    logger.error(`[${context}]`, error);

    // Extract error details
    const errorDetails = this.extractErrorDetails(error);

    // Show notification if enabled
    if (showToast) {
      this.showErrorNotification(errorDetails);
    }

    return errorDetails;
  }

  /**
   * Extract detailed error information
   */
  extractErrorDetails(error) {
    // Network error (no response)
    if (!error.response) {
      return {
        type: 'network',
        message: 'אין חיבור לשרת. אנא בדוק את חיבור האינטרנט שלך.',
        status: null
      };
    }

    const { status, data } = error.response;

    // HTTP status-based errors
    switch (status) {
      case 400:
        return {
          type: 'validation',
          message: data?.detail || data?.error || 'הנתונים שהוזנו אינם תקינים',
          status: 400,
          details: data?.detail
        };

      case 401:
        return {
          type: 'authentication',
          message: 'אין הרשאה. נא להתחבר מחדש.',
          status: 401
        };

      case 403:
        return {
          type: 'authorization',
          message: 'אין לך הרשאה לבצע פעולה זו',
          status: 403
        };

      case 404:
        return {
          type: 'not_found',
          message: 'המשאב המבוקש לא נמצא',
          status: 404
        };

      case 409:
        return {
          type: 'conflict',
          message: data?.detail || 'קיים קונפליקט - הפריט כבר קיים במערכת',
          status: 409
        };

      case 422:
        return {
          type: 'validation',
          message: 'שגיאת אימות נתונים',
          status: 422,
          details: data?.detail
        };

      case 429:
        return {
          type: 'rate_limit',
          message: 'יותר מדי בקשות. אנא נסה שוב מאוחר יותר.',
          status: 429
        };

      case 500:
        return {
          type: 'server',
          message: 'שגיאת שרת פנימית. אנא נסה שוב מאוחר יותר.',
          status: 500
        };

      case 503:
        return {
          type: 'unavailable',
          message: 'השירות אינו זמין כרגע. אנא נסה שוב מאוחר יותר.',
          status: 503
        };

      default:
        return {
          type: 'unknown',
          message: data?.detail || data?.error || 'אירעה שגיאה לא צפויה',
          status: status
        };
    }
  }

  /**
   * Show error notification
   */
  showErrorNotification(errorDetails) {
    const { type, message } = errorDetails;

    const options = {
      position: 'top-left',
      autoClose: type === 'network' ? false : 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      rtl: true
    };

    toast.error(message, options);
  }

  /**
   * Handle validation errors (form fields)
   */
  handleValidationErrors(errors) {
    if (typeof errors === 'object') {
      Object.entries(errors).forEach(([field, messages]) => {
        const errorMessage = Array.isArray(messages) ? messages[0] : messages;
        toast.error(`${field}: ${errorMessage}`, {
          position: 'top-left',
          rtl: true
        });
      });
    }
  }

  /**
   * Handle 401 errors (auto-logout)
   */
  handleUnauthorized() {
    console.log('🚨 handleUnauthorized called');
    console.trace('Called from:');
    logger.warn('Unauthorized access - logging out');
    
    // Only redirect if we're not already on the login page
    if (window.location.pathname !== '/login') {
      // Clear all auth-related items
      localStorage.removeItem('token');
      localStorage.removeItem('loginTime');
      localStorage.removeItem('rememberMe');
      // Redirect to login
      console.log('🔄 Redirecting to /login');
      window.location.href = '/login';
    } else {
      console.log('ℹ️ Already on login page, not redirecting');
    }
  }
}

export default new ErrorHandler();
