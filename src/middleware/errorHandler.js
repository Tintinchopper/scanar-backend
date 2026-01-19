const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Joi validation error
  if (err.details) {
    const details = Array.isArray(err.details)
      ? err.details.map((d) => ({ field: d.path?.join('.') || d.path, message: d.message }))
      : [{ field: 'unknown', message: err.details }];
    return res.status(400).json({
      error: 'Validation error',
      details,
    });
  }

  // Firebase errors
  if (err.code?.includes('auth')) {
    return res.status(401).json({ error: 'Authentication failed' });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;
