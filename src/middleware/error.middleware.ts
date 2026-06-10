import { Request, Response, NextFunction } from 'express';

export function errorHandler(error: any, req: Request, res: Response, next: NextFunction) {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'An internal server error occurred';

  console.error('💥 SYSTEM ERROR CAPTURED:', {
    message: error.message,
    stack: process.env.NODE_ENV !== 'production' ? error.stack : undefined,
    path: req.path,
    method: req.method,
  });

  return res.status(statusCode).json({
    success: false,
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: message,
      details: error.details || null,
      ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
    },
  });
}
