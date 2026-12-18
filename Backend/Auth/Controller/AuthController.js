import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../Model/AuthModel.js";
import sendEmail from "../../config/nodemail.js";
import cloudinary from "../../config/cloudinary.js";

// Helper: Upload buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "foodbridge/profiles" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    stream.end(buffer);
  });
};

// Helper: Set JWT Cookie
const sendTokenCookie = (res, userId, role) => {
  const token = jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// Helper: Styled HTML OTP Email Template
// Helper: Modern Styled HTML OTP Email Template
const otpEmailTemplate = ({ name, otp, title = "Verify Your Email" }) => {
  const isReset = title.toLowerCase().includes("reset");
  const subtitle = isReset
    ? "We received a request to reset your FoodBridge password."
    : "Welcome to FoodBridge! Please verify your email address to activate your account.";
  const accentColor = isReset ? "#ea580c" : "#16a34a";
  const accentDark = isReset ? "#c2410c" : "#15803d";
  const badgeBg = isReset ? "#fff7ed" : "#f0fdf4";
  const badgeBorder = isReset ? "#fdba74" : "#86efac";

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} - FoodBridge</title>
  </head>
  <body style="margin:0; padding:0; background-color:#f3f4f6; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing:antialiased;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f4f6; padding:40px 16px;">
      <tr>
        <td align="center">
          <!-- Main Card -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px; background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 10px 25px rgba(0,0,0,0.06); border:1px solid #e5e7eb;">
            
            <!-- Top Accent Bar -->
            <tr>
              <td style="height:6px; background:linear-gradient(90deg, ${accentColor}, #22c55e);"></td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding:32px 32px 20px; text-align:center;">
                <div style="display:inline-block; background-color:${badgeBg}; border:1px solid ${badgeBorder}; border-radius:12px; padding:10px 18px; margin-bottom:16px;">
                  <span style="font-size:20px; font-weight:800; color:${accentDark}; letter-spacing:-0.3px;">🍲 FoodBridge</span>
                </div>
                <p style="margin:0; font-size:13px; color:#6b7280; letter-spacing:0.6px; text-transform:uppercase; font-weight:600;">
                  Sharing Food • Saving Lives
                </p>
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="padding:0 32px;">
                <div style="height:1px; background-color:#f3f4f6;"></div>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding:28px 32px 24px; color:#1f2937;">
                <h2 style="margin:0 0 12px; font-size:22px; font-weight:700; color:#111827; text-align:center;">
                  ${title}
                </h2>
                <p style="margin:0 0 8px; font-size:15px; line-height:1.6; color:#374151;">
                  Hello <strong>${name}</strong>,
                </p>
                <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#4b5563;">
                  ${subtitle} Use the one-time verification code below:
                </p>

                <!-- OTP Box -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
                  <tr>
                    <td align="center" style="background-color:${badgeBg}; border:2px dashed ${accentColor}; border-radius:12px; padding:22px 16px;">
                      <span style="font-size:36px; font-weight:800; letter-spacing:10px; color:${accentDark}; font-family:'Courier New', Courier, monospace; display:inline-block; padding-left:10px;">
                        ${otp}
                      </span>
                    </td>
                  </tr>
                </table>

                <!-- Expiry & Security Info -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f9fafb; border-radius:10px; border:1px solid #e5e7eb; padding:14px 16px;">
                  <tr>
                    <td style="font-size:13px; line-height:1.5; color:#4b5563;">
                      ⏳ <strong>Expires in 10 minutes</strong><br/>
                      🔒 Never share this OTP with anyone. FoodBridge staff will never ask for your code.
                    </td>
                  </tr>
                </table>

                <p style="margin:24px 0 0; font-size:13px; line-height:1.5; color:#6b7280; text-align:center;">
                  If you didn't request this email, you can safely ignore it.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f9fafb; padding:20px 32px; text-align:center; border-top:1px solid #e5e7eb;">
                <p style="margin:0 0 4px; font-size:12px; font-weight:600; color:#4b5563;">
                  FoodBridge — Connecting Surplus Food With Those In Need
                </p>
                <p style="margin:0; font-size:11px; color:#9ca3af;">
                  © ${new Date().getFullYear()} FoodBridge. All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};
// 1. Register + Send OTP (DP optional)
// 1. Register + Send OTP (DP optional)
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, organizationName, address } =
      req.body;

    const existingUser = await User.findOne({ email });

    // If user exists and is already verified, block registration
    if (existingUser && existingUser.isEmailVerified) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // Send OTP email FIRST (so failed email doesn't save a stuck user)
    await sendEmail({
      to: email,
      subject: "FoodBridge - Email Verification OTP",
      html: otpEmailTemplate({
        name,
        otp,
        title: "Verify Your Email",
      }),
    });

    let profileImage = existingUser?.profileImage || { url: "", publicId: "" };
    if (req.file) {
      if (profileImage.publicId) {
        await cloudinary.uploader.destroy(profileImage.publicId);
      }
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      profileImage = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    }

    let user;
    if (existingUser && !existingUser.isEmailVerified) {
      // Update existing unverified user and resend OTP
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.phone = phone;
      existingUser.role = role;
      existingUser.organizationName = organizationName;
      existingUser.address = address;
      existingUser.profileImage = profileImage;
      existingUser.otp = otp;
      existingUser.otpExpiry = otpExpiry;
      user = await existingUser.save();
    } else {
      // Create new user only after email is sent
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        role,
        organizationName,
        address,
        profileImage,
        otp,
        otpExpiry,
      });
    }

    res.status(201).json({
      success: true,
      message: "Registration successful! OTP has been sent to your email.",
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Verify Register OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    if (user.otp !== otp || user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.isEmailVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    sendTokenCookie(res, user._id, user.role);

    res.status(200).json({
      success: true,
      message: "Email verified successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage.url,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    if (!user.isEmailVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email OTP first" });
    }

    sendTokenCookie(res, user._id, user.role);

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
        profileImage: user.profileImage.url,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Logout
export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ success: true, message: "Logout successful" });
};

// 5. Forgot Password - Send OTP
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Email is not registered" });

    const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = resetOtp;
    user.resetPasswordOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: email,
      subject: "FoodBridge - Password Reset OTP",
      html: otpEmailTemplate({
        name: user.name,
        otp: resetOtp,
        title: "Reset Your Password",
      }),
    });

    res.status(200).json({
      success: true,
      message: "Password reset OTP has been sent to your email",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (
      user.resetPasswordOtp !== otp ||
      user.resetPasswordOtpExpiry < new Date()
    ) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordOtp = null;
    user.resetPasswordOtpExpiry = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully! You can now log in.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 7. Get My Profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -otp -otpExpiry -resetPasswordOtp -resetPasswordOtpExpiry",
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 8. Update Profile Details
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, organizationName, address } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (organizationName !== undefined)
      user.organizationName = organizationName;
    if (address !== undefined) user.address = address;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        organizationName: user.organizationName,
        address: user.address,
        profileImage: user.profileImage.url,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 9. Upload / Change Profile Image
export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file selected" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.profileImage?.publicId) {
      await cloudinary.uploader.destroy(user.profileImage.publicId);
    }

    const result = await uploadToCloudinary(req.file.buffer);
    user.profileImage = {
      url: result.secure_url,
      publicId: result.public_id,
    };
    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile image updated successfully",
      profileImage: user.profileImage.url,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 10. Delete Profile Image
export const deleteProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.profileImage?.publicId) {
      return res.status(400).json({ message: "No image available to delete" });
    }

    await cloudinary.uploader.destroy(user.profileImage.publicId);

    user.profileImage = { url: "", publicId: "" };
    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile image deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 11. Change Password (Logged-in user)
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
