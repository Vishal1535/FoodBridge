import jwt from "jsonwebtoken";
import User from "../Auth/Model/AuthModel.js";

// 1. Check if the user is logged in (via JWT Cookie)
export const isAuthorized = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! Please log in first.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User does not exist.",
      });
    }

    req.user = user; // Provides req.user.id and req.user.role in the next controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

// 2. Role check middleware (e.g., authorizeRoles('admin') or authorizeRoles('donor', 'admin'))
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied! This route is restricted to (${roles.join(", ")}).`,
      });
    }
    next();
  };
};
