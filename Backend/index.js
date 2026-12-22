import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/connectDB.js";
import AuthRouter from "./Auth/Route/AuthRoute.js";
import foodRouter from "./Food/Route/FoodRoute.js";

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// ES Modules mein __dirname banane ka tareeka
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Core Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Uploaded food photos ko serve karne ke liye static folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health Check / Test Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FoodBridge API is running 🚀",
  });
});

// TODO: Next step mein routes connect karenge
// import authRoutes from './routes/authRoutes.js';
// app.use('/api/auth', authRoutes);
app.use("/",AuthRouter)
app.use("/",foodRouter)

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
