/**
 * Notification System using react-toastify
 * Provides consistent notifications across the app
 */

import { toast } from 'react-toastify';
import logger from './logger';

class NotificationService {
  constructor() {
    this.defaultOptions = {
      position: 'top-left',
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      rtl: true
    };
  }

  /**
   * Show success notification
   */
  success(message, options = {}) {
    logger.info('Success notification:', message);
    toast.success(message, { ...this.defaultOptions, ...options });
  }

  /**
   * Show error notification
   */
  error(message, options = {}) {
    logger.error('Error notification:', message);
    toast.error(message, {
      ...this.defaultOptions,
      autoClose: 6000,
      ...options
    });
  }

  /**
   * Show warning notification
   */
  warning(message, options = {}) {
    logger.warn('Warning notification:', message);
    toast.warning(message, { ...this.defaultOptions, ...options });
  }

  /**
   * Show info notification
   */
  info(message, options = {}) {
    logger.info('Info notification:', message);
    toast.info(message, { ...this.defaultOptions, ...options });
  }

  /**
   * Show loading notification (returns toast ID)
   */
  loading(message) {
    return toast.loading(message, {
      position: 'top-left',
      rtl: true
    });
  }

  /**
   * Update existing notification
   */
  update(toastId, { type, message }) {
    toast.update(toastId, {
      render: message,
      type: type,
      isLoading: false,
      autoClose: 4000,
      rtl: true
    });
  }

  /**
   * Dismiss specific notification
   */
  dismiss(toastId) {
    toast.dismiss(toastId);
  }

  /**
   * Dismiss all notifications
   */
  dismissAll() {
    toast.dismiss();
  }

  /**
   * Show notification for API operation
   */
  apiOperation(operation, promise) {
    const loadingId = this.loading(`${operation}...`);

    promise
      .then(() => {
        this.update(loadingId, {
          type: 'success',
          message: `${operation} הושלם בהצלחה!`
        });
      })
      .catch((error) => {
        this.update(loadingId, {
          type: 'error',
          message: error.message || `${operation} נכשל`
        });
      });

    return promise;
  }

  /**
   * Show notification for form submission
   */
  formSuccess(entityName, action = 'נשמר') {
    this.success(`${entityName} ${action} בהצלחה!`, {
      icon: '✅'
    });
  }

  /**
   * Show notification for deletion
   */
  deleteSuccess(entityName) {
    this.success(`${entityName} נמחק בהצלחה`, {
      icon: '🗑️'
    });
  }
}

export default new NotificationService();
