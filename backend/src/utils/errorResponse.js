/**
 * SEMS — Custom Error Response Class
 * 
 * Extends the native Error with an HTTP status code
 * so the global error handler can send structured responses.
 */

class ErrorResponse extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ErrorResponse;
