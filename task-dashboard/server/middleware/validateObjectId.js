const AppError = require('../utils/AppError');

// Strict 24-char hex check (mongoose.isValidObjectId also accepts 12-char strings).
const OBJECT_ID = /^[a-f\d]{24}$/i;

module.exports = function validateObjectId(req, res, next) {
  if (!OBJECT_ID.test(req.params.id)) {
    return next(new AppError('Invalid task id', 400));
  }
  next();
};
