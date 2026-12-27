import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../axiosInstance";

// 1. Register (supports FormData for optional profileImage or JSON)
export const registerThunk = createAsyncThunk(
  "auth/register",
  async (formData, { rejectWithValue }) => {
    try {
      const isFormData = formData instanceof FormData;
      const { data } = await axiosInstance.post("/register", formData, {
        headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
      });
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Registration failed",
      );
    }
  },
);

// 2. Verify OTP
export const verifyOtpThunk = createAsyncThunk(
  "auth/verifyOtp",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/verify-otp", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "OTP verification failed",
      );
    }
  },
);

// 2b. Resend Verify OTP
export const resendOtpThunk = createAsyncThunk(
  "auth/resendOtp",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/resend-otp", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to resend OTP",
      );
    }
  },
);

// 3. Login
export const loginThunk = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/login", credentials);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  },
);

// 3b. Continue with Google
export const continueWithGoogleThunk = createAsyncThunk(
  "auth/continueWithGoogle",
  async (token, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/google", { token });
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Google login failed",
      );
    }
  },
);

// 4. Logout
export const logoutThunk = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/logout");
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Logout failed");
    }
  },
);

// 5. Forgot Password (Send Reset OTP)
export const forgotPasswordThunk = createAsyncThunk(
  "auth/forgotPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/forgot-password", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send reset OTP",
      );
    }
  },
);

// 6. Reset Password
export const resetPasswordThunk = createAsyncThunk(
  "auth/resetPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post("/reset-password", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Password reset failed",
      );
    }
  },
);

// 7. Get My Profile
export const getProfileThunk = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get("/profile");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch profile",
      );
    }
  },
);

// 8. Update Profile Details
export const updateProfileThunk = createAsyncThunk(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put("/profile", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update profile",
      );
    }
  },
);

// 9. Upload / Change Profile Image
export const uploadProfileImageThunk = createAsyncThunk(
  "auth/uploadProfileImage",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put("/profile/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload profile image",
      );
    }
  },
);

// 10. Delete Profile Image
export const deleteProfileImageThunk = createAsyncThunk(
  "auth/deleteProfileImage",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.delete("/profile/image");
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete profile image",
      );
    }
  },
);

// 11. Change Password (Logged-in user)
export const changePasswordThunk = createAsyncThunk(
  "auth/changePassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put("/change-password", payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to change password",
      );
    }
  },
);
