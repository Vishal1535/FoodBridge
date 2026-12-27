import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../Model/AuthModel.js";
import sendEmail from "../../config/nodemail.js";
import cloudinary from "../../config/cloudinary.js";

// Google login token check karne wala tool
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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

// Helper: OTP Email Template
const otpEmailTemplate = ({ name, otp, title = "Verify Your Email" }) => {
  const isReset = title.toLowerCase().includes("reset");

  const accentDark = isReset ? "#c2410c" : "#15803d";
  const badgeBg = isReset ? "#fff7ed" : "#f0fdf4";
  const badgeBorder = isReset ? "#fed7aa" : "#bbf7d0";

  const subtitle = isReset
    ? "We received a request to reset your FoodBridge account password."
    : "Welcome to FoodBridge! Verify your email address to get started.";

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - FoodBridge</title>
  </head>

  <body style="margin:0;padding:0;background:#f4f7f5;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f5;padding:40px 15px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e5e7eb;">
            <tr>
              <td style="height:7px;background:linear-gradient(90deg,#16a34a,#f97316);"></td>
            </tr>

            <tr>
              <td align="center" style="padding:35px 25px 20px;">
                <div style="display:inline-block;padding:12px 22px;background:#f0fdf4;border-radius:12px;border:1px solid #bbf7d0;">
                  <span style="font-size:25px;font-weight:800;color:#15803d;">🍲 FoodBridge</span>
                </div>
                <p style="color:#9ca3af;font-size:11px;font-weight:bold;letter-spacing:2px;margin:12px 0 0;">
                  SHARING FOOD • SAVING LIVES
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:15px 30px 30px;">
                <h1 style="margin:0 0 15px;text-align:center;font-size:25px;color:#111827;">
                  ${title}
                </h1>
                <p style="font-size:15px;color:#374151;line-height:1.7;">
                  Hello <strong>${name}</strong>,
                </p>
                <p style="font-size:14px;color:#6b7280;line-height:1.8;text-align:center;">
                  ${subtitle}
                </p>

                <div style="margin:30px 0;padding:25px 15px;background:${badgeBg};border:1px solid ${badgeBorder};border-radius:15px;text-align:center;">
                  <p style="margin:0 0 15px;color:${accentDark};font-size:12px;font-weight:bold;letter-spacing:2px;">
                    YOUR VERIFICATION CODE
                  </p>
                  <div style="font-size:36px;font-weight:800;letter-spacing:10px;color:${accentDark};font-family:Courier New,monospace;">
                    ${otp}
                  </div>
                  <p style="margin:15px 0 0;font-size:12px;color:#6b7280;">
                    Enter this code in your FoodBridge application.
                  </p>
                </div>

                <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;">
                  <tr>
                    <td style="padding:16px;">
                      <p style="margin:0 0 7px;font-size:14px;font-weight:bold;color:#c2410c;">
                        ⏳ OTP expires in 10 minutes
                      </p>
                      <p style="margin:0;font-size:12px;line-height:1.7;color:#78716c;">
                        For your account security, never share this verification code with anyone.
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="margin:25px 0 0;text-align:center;font-size:12px;line-height:1.7;color:#9ca3af;">
                  If you didn't request this code, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:22px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;">
                <p style="margin:0 0 8px;font-size:13px;font-weight:bold;color:#374151;">FoodBridge</p>
                <p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.6;">
                  Connecting Surplus Food With Those In Need.
                  <br>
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
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, organizationName, address } =
      req.body;

    // if (role && !["donor", "ngo"].includes(role)) {
    //   return res.status(400).json({ message: "Invalid role" });
    // }

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.isEmailVerified) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    // Pehle email bhejo, taaki fail hone par user save na ho
    await sendEmail({
      to: email,
      subject: "FoodBridge - Email Verification OTP",
      html: otpEmailTemplate({ name, otp, title: "Verify Your Email" }),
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
    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.phone = phone;
      existingUser.role = role || "ngo";
      existingUser.organizationName = organizationName;
      existingUser.address = address;
      existingUser.profileImage = profileImage;
      existingUser.otp = otp;
      existingUser.otpExpiry = otpExpiry;
      user = await existingUser.save();
    } else {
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

    if (!otp || user.otp !== otp || user.otpExpiry < new Date()) {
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

// 2b. Resend Verify OTP
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await sendEmail({
      to: email,
      subject: "FoodBridge - New Verification OTP",
      html: otpEmailTemplate({
        name: user.name,
        otp,
        title: "Verify Your Email",
      }),
    });

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    res.status(200).json({
      success: true,
      message: "New OTP has been sent to your email.",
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

    if (!user.password) {
      return res.status(400).json({ message: "Please continue with Google" });
    }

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

    const resetOtp = crypto.randomInt(100000, 1000000).toString();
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
      !otp ||
      user.resetPasswordOtp !== otp ||
      user.resetPasswordOtpExpiry < new Date()
    ) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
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

    if (!user.password) {
      return res
        .status(400)
        .json({ message: "Use Forgot Password to set a password first" });
    }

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

// 12. Continue with Google
export const continueWithGoogle = async (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ message: "Google token is required" });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error("Google verify error:", error.message);
    return res.status(401).json({ message: "Invalid or expired Google token" });
  }

  try {
    const { sub, name, email, picture, email_verified } = payload;
    if (!email_verified) {
      return res.status(401).json({ message: "Google email is not verified" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId: sub,
        role: "ngo",
        isEmailVerified: true,
        profileImage: { url: picture || "", publicId: "" },
      });
    } else if (!user.isEmailVerified) {
      // Unverified account ka purana password badal do
      user.password = await bcrypt.hash(crypto.randomUUID(), 10);
      user.googleId = sub;
      user.isEmailVerified = true;
      user.otp = null;
      user.otpExpiry = null;
      await user.save();
    }

    sendTokenCookie(res, user._id, user.role);

    return res.status(200).json({
      success: true,
      message: "Logged in with Google successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
        profileImage: user.profileImage?.url || "",
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Google login error:", error);
    return res.status(500).json({ message: error.message });
  }
};
