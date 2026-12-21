module.exports = (error, req, res, next) => {
  let status = error.statusCode || 500;
  let message = error.message || 'Server error';
  if (error.name === 'CastError') { status = 404; message = 'Resource not found'; }
  if (error.code === 11000) { status = 409; message = 'Duplicate value'; }
  if (error.name === 'ValidationError') { status = 400; message = Object.values(error.errors).map(e => e.message).join(', '); }
  res.status(status).json({message, ...(process.env.NODE_ENV !== 'production' && {stack: error.stack})});
};
