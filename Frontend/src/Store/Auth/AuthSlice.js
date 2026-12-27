import { createSlice } from "@reduxjs/toolkit";
import {
  registerThunk,
  verifyOtpThunk,
  loginThunk,
  continueWithGoogleThunk,
  logoutThunk,
  forgotPasswordThunk,
  resetPasswordThunk,
  getProfileThunk,
  updateProfileThunk,
  uploadProfileImageThunk,
  deleteProfileImageThunk,
  changePasswordThunk,
} from "./AuthApi";

const USER_KEY = "foodbridge_user";

// Helper: Load saved user from localStorage on page refresh
const savedUser = localStorage.getItem(USER_KEY)
  ? JSON.parse(localStorage.getItem(USER_KEY))
  : null;

const initialState = {
  user: savedUser,
  isAuthorized: Boolean(savedUser),
  pendingEmail: null, // Holds email between register -> verifyOtp
  loading: false,
  error: null,
  message: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthorized = false;
      state.pendingEmail = null;
      localStorage.removeItem(USER_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      // 1. Register (sends OTP, does NOT authorize yet)
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingEmail = action.payload.email;
        state.message = action.payload.message;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 2. Verify OTP (sets user + isAuthorized + localStorage)
      .addCase(verifyOtpThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(verifyOtpThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthorized = true;
        state.pendingEmail = null;
        state.message = action.payload.message;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(verifyOtpThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 3. Login (sets user + isAuthorized + localStorage)
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthorized = true;
        state.message = action.payload.message;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 3b. Continue with Google (sets user + isAuthorized + localStorage)
      .addCase(continueWithGoogleThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(continueWithGoogleThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthorized = true;
        state.message = action.payload.message;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(continueWithGoogleThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 4. Logout (clears user + isAuthorized + localStorage)
      .addCase(logoutThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthorized = false;
        state.pendingEmail = null;
        state.message = action.payload.message;
        localStorage.removeItem(USER_KEY);
      })
      .addCase(logoutThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 5. Forgot Password
      .addCase(forgotPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(forgotPasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message;
      })
      .addCase(forgotPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 6. Reset Password
      .addCase(resetPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(resetPasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message;
      })
      .addCase(resetPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 7. Get My Profile (normalizes profileImage object to url string)
      .addCase(getProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        const u = action.payload.user;
        const normalizedUser = {
          ...u,
          id: u._id || u.id,
          profileImage:
            typeof u.profileImage === "string"
              ? u.profileImage
              : u.profileImage?.url || "",
        };
        state.user = normalizedUser;
        state.isAuthorized = true;
        localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
      })
      .addCase(getProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 8. Update Profile Details
      .addCase(updateProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.message = action.payload.message;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(updateProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 9. Upload / Change Profile Image
      .addCase(uploadProfileImageThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(uploadProfileImageThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (state.user) {
          state.user.profileImage = action.payload.profileImage;
          localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        }
        state.message = action.payload.message;
      })
      .addCase(uploadProfileImageThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 10. Delete Profile Image
      .addCase(deleteProfileImageThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(deleteProfileImageThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (state.user) {
          state.user.profileImage = "";
          localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        }
        state.message = action.payload.message;
      })
      .addCase(deleteProfileImageThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 11. Change Password
      .addCase(changePasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(changePasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message;
      })
      .addCase(changePasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearMessage, clearAuth } = authSlice.actions;
const authReducer = authSlice.reducer;
export default authReducer;
