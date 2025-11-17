
import { api_error } from "../utils/errorhandler.js";

const errorHandler = (err, req, res, next) => {
  // MongoDB Duplicate Key (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return res.status(409).json({
      success: false,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} '${value}' already exists`,
      error: err
    });
  }

  // Custom api_error
  if (err instanceof api_error) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      error: err.error,
      data: err.data
    });
  }

  // Default 500
  console.error("UNHANDLED ERROR:", err);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: process.env.NODE_ENV === "development" ? err : {}
  });
};

export { errorHandler }