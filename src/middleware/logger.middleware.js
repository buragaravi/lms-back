import logger from '../utils/logger.js';

/**
 * Request Logger Middleware
 * Logs HTTP requests
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log request
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.url} ${res.statusCode}`, {
      duration: `${duration}ms`,
      statusCode: res.statusCode,
    });
  });

  next();
};

export default requestLogger;

