export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const notFoundHandler = (_request, _response, next) => {
  next(new AppError(404, 'Route not found'));
};

export const errorHandler = (error, _request, response, _next) => {
  const statusCode = error.statusCode ?? 500;

  response.status(statusCode).json({
    error: error.message ?? 'Unexpected server error',
    details: error.details ?? null
  });
};
