/**
 * Custom hook for component-level logging
 */

import { useEffect, useRef } from 'react';
import logger from '../utils/logger';

export default function useLogger(componentName) {
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    logger.debug(`[${componentName}] Mounted (render #${renderCount.current})`);

    return () => {
      logger.debug(`[${componentName}] Unmounted`);
    };
  }, [componentName]);

  const log = {
    info: (message, ...args) => logger.info(`[${componentName}] ${message}`, ...args),
    warn: (message, ...args) => logger.warn(`[${componentName}] ${message}`, ...args),
    error: (message, ...args) => logger.error(`[${componentName}] ${message}`, ...args),
    debug: (message, ...args) => logger.debug(`[${componentName}] ${message}`, ...args),
    action: (action, details) => logger.logAction(`${componentName}:${action}`, details)
  };

  return log;
}
