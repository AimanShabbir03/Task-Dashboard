class AppError extends Error {
  constructor(message, status = 500, details = undefined) {
    super(message);
    this.status = status;
    this.details = details; // [{ field, message }]
    this.expose = true;
  }
}

module.exports = AppError;
