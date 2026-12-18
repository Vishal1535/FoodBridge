import nodemailer from "nodemailer";
import dotenv from 'dotenv'
dotenv.config()
const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 587,
    secure: false, // 587 ke liye false
    auth: {
      user: process.env.BREVO_SMTP_USER, // Brevo ka login email / SMTP user
      pass: process.env.BREVO_SMTP_KEY, // Brevo ka SMTP key
    },
  });

  const info = await transporter.sendMail({
    from: `"${process.env.SENDER_NAME || "FoodBridge"}" <${process.env.SENDER_EMAIL}>`,
    to,
    subject,
    html,
  });

  return info;
};

export default sendEmail;
