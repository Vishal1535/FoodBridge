import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    googleId: { type: String },
    password: {
      type: String,
      required: function () {
        return !this.googleId; // Google user ko zaroorat nahi
      },
      minlength: 6,
    },
    phone: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      trim: true,
    },
    role: {
      type: String,
      enum: ["donor", "ngo", "admin"],
      default: "donor",
    },
    organizationName: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    profileImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    isVerified: { type: Boolean, default: false }, // Admin approval
    isEmailVerified: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    resetPasswordOtp: { type: String, default: null },
    resetPasswordOtpExpiry: { type: Date, default: null },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
