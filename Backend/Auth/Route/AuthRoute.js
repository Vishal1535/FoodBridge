import express from "express";
import {
  register,
  verifyOtp,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  uploadProfileImage,
  deleteProfileImage,
  changePassword,
  resendOtp,
  continueWithGoogle,
} from "../Controller/AuthController.js";
import { isAuthorized } from "../../Middleware/isAuthorized.js";
import upload from "../../Middleware/upload.js";

const AuthRouter = express.Router();

// Public Auth Routes
AuthRouter.post("/register", upload.single("profileImage"), register);
AuthRouter.post("/verify-otp", verifyOtp);
AuthRouter.post("/login", login);
AuthRouter.post("/google", continueWithGoogle);
AuthRouter.post("/logout", logout);
AuthRouter.post("/forgot-password", forgotPassword);
AuthRouter.post("/reset-password", resetPassword);
AuthRouter.post("/resend-otp", resendOtp);

// Protected Profile Routes (Login required)
AuthRouter.get("/profile", isAuthorized, getProfile);
AuthRouter.put("/profile", isAuthorized, updateProfile);
AuthRouter.put(
  "/profile/image",
  isAuthorized,
  upload.single("profileImage"),
  uploadProfileImage,
);
AuthRouter.delete("/profile/image", isAuthorized, deleteProfileImage);
AuthRouter.put("/change-password", isAuthorized, changePassword);

export default AuthRouter;
