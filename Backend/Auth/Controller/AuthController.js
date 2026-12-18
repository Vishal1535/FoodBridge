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
const otpEmailTemplate = ({ name, otp, title = "Verify Your Email" }) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0; padding:0; background-color:#f4f7f5; font-family:Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:500px; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
            
            <!-- Header -->
            <tr>
              <td style="background:#16a34a; padding:24px; text-align:center;">
                <h1 style="margin:0; color:#ffffff; font-size:24px; letter-spacing:0.5px;">FoodBridge</h1>
                <p style="margin:6px 0 0; color:#dcfce7; font-size:13px;">Sharing food, saving lives</p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:30px 28px; color:#1f2937;">
                <h2 style="margin:0 0 12px; font-size:20px; color:#111827;">${title}</h2>
                <p style="margin:0 0 20px; font-size:15px; line-height:1.6; color:#4b5563;">
                  Hello <strong>${name}</strong>,<br/>
                  Use the verification code below to complete your request. This code is valid for <strong>10 minutes</strong>.
                </p>

                <!-- OTP Box -->
                <div style="background:#f0fdf4; border:1px dashed #16a34a; border-radius:8px; padding:18px; text-align:center; margin:20px 0;">
                  <span style="font-size:32px; font-weight:bold; letter-spacing:8px; color:#15803d;">${otp}</span>
                </div>

                <p style="margin:20px 0 0; font-size:13px; line-height:1.5; color:#6b7280;">
                  If you didn't request this code, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background:#f9fafb; padding:16px; text-align:center; border-top:1px solid #e5e7eb;">
                <p style="margin:0; font-size:12px; color:#9ca3af;">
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

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    let profileImage = { url: "", publicId: "" };
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      profileImage = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    const user = await User.create({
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

    await sendEmail({
      to: email,
      subject: "FoodBridge - Email Verification OTP",
      html: otpEmailTemplate({
        name,
        otp,
        title: "Verify Your Email",
      }),
    });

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
