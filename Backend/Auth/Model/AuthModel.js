import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["donor", "ngo", "admin"],
      default: "donor",
    },
    organizationName: {
      type: String,
      trim: true,
      default: "", // Hotel ya Ashram ka naam
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    profileImage: {
      url: { type: String, default: "" }, // Optional - Cloudinary URL
      publicId: { type: String, default: "" }, // Delete/update ke kaam aayega
    },
    isVerified: {
      type: Boolean,
      default: false, // Admin approve karega tab true hoga
    },
    isEmailVerified: {
      type: Boolean,
      default: false, // Email OTP verify hone par true hoga
    },
    otp: {
      type: String,
      default: null, // Register email OTP
    },
    otpExpiry: {
      type: Date,
      default: null,
    },
    resetPasswordOtp: {
      type: String,
      default: null, // Forgot password OTP
    },
    resetPasswordOtpExpiry: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
