// utils/errorhandler.js
class api_error extends Error {
  constructor(status, message = "something went wrong", error = [], stack = "") {
    super(message);  // ← THIS LINE WAS MISSING

    this.status = status;
    this.message = message;
    this.error = error;
    this.success = false;
    this.data = null;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export { api_error };