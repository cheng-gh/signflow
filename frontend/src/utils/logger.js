/**
 * Comprehensive Logging System
 * Supports different log levels and remote logging
 */

class Logger {
  constructor() {
    this.logLevel = import.meta.env.VITE_LOG_LEVEL || 'info';
    this.remoteLoggingEnabled = import.meta.env.VITE_REMOTE_LOGGING === 'true';
    this.apiUrl = import.meta.env.VITE_API_URL;
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3,
      trace: 4
    };
  }

  /**
   * Log error message
   */
  error(message, ...args) {
    if (this.shouldLog('error')) {
      console.error(`[ERROR] ${this.getTimestamp()}`, message, ...args);
      this.sendToRemote('error', message, args);
    }
  }

  /**
   * Log warning message
   */
  warn(message, ...args) {
    if (this.shouldLog('warn')) {
      console.warn(`[WARN] ${this.getTimestamp()}`, message, ...args);
      this.sendToRemote('warn', message, args);
    }
  }

  /**
   * Log info message
   */
  info(message, ...args) {
    if (this.shouldLog('info')) {
      console.info(`[INFO] ${this.getTimestamp()}`, message, ...args);
    }
  }

  /**
   * Log debug message
   */
  debug(message, ...args) {
    if (this.shouldLog('debug')) {
      console.debug(`[DEBUG] ${this.getTimestamp()}`, message, ...args);
    }
  }

  /**
   * Log trace message
   */
  trace(message, ...args) {
    if (this.shouldLog('trace')) {
      console.trace(`[TRACE] ${this.getTimestamp()}`, message, ...args);
    }
  }

  /**
   * Log user action for analytics
   */
  logAction(action, details = {}) {
    this.info(`User Action: ${action}`, details);
    
    // Send to analytics if configured
    if (window.gtag) {
      window.gtag('event', action, details);
    }
  }

  /**
   * Log API call
   */
  logApiCall(method, url, status, duration) {
    this.debug(`API ${method} ${url} - ${status} (${duration}ms)`);
  }

  /**
   * Check if should log at this level
   */
  shouldLog(level) {
    return this.levels[level] <= this.levels[this.logLevel];
  }

  /**
   * Get formatted timestamp
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Send critical logs to remote server
   */
  async sendToRemote(level, message, args) {
    if (!this.remoteLoggingEnabled || level === 'debug' || level === 'trace') {
      return;
    }

    try {
      const logData = {
        level,
        message: typeof message === 'string' ? message : JSON.stringify(message),
        args: args,
        timestamp: this.getTimestamp(),
        url: window.location.href,
        userAgent: navigator.userAgent,
        userId: this.getUserId()
      };

      // Send asynchronously (fire and forget)
      fetch(`${this.apiUrl}/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
      }).catch(() => {
        // Silently fail - don't want logging to break the app
      });
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Get current user ID from storage
   */
  getUserId() {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      return user?.id || 'anonymous';
    } catch {
      return 'anonymous';
    }
  }
}

export default new Logger();
