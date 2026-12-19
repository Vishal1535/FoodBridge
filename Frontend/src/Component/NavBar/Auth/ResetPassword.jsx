import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Home,
  ShieldCheck,
  Heart,
  Clock,
  RotateCw,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  resetPasswordThunk,
  forgotPasswordThunk,
} from "../../../Store/Auth/AuthApi";
import { useTheme } from "../../../Context/ThemeContext";

const WORDS = [
  "Reset password",
  "Check your inbox",
  "Create new key",
  "Almost done!",
];

const STARS = [
  { l: "8%", t: "10%", d: 0 },
  { l: "18%", t: "22%", d: 1.2 },
  { l: "30%", t: "8%", d: 2.1 },
  { l: "44%", t: "16%", d: 0.6 },
  { l: "58%", t: "6%", d: 1.8 },
  { l: "70%", t: "20%", d: 0.3 },
  { l: "82%", t: "9%", d: 2.4 },
  { l: "92%", t: "24%", d: 1.0 },
  { l: "12%", t: "36%", d: 1.6 },
  { l: "88%", t: "40%", d: 0.9 },
];

const OTP_VALID_SECONDS = 10 * 60; // 10 minutes
const RESEND_COOLDOWN_SECONDS = 60; // 1 minute

const STORAGE_KEYS = {
  email: "fb_reset_email",
  otpExpiry: "fb_reset_otp_expiry",
  resendExpiry: "fb_reset_resend_expiry",
};

const getRemainingSeconds = (key, fallbackSeconds) => {
  const saved = sessionStorage.getItem(key);
  if (saved) {
    const remaining = Math.ceil((Number(saved) - Date.now()) / 1000);
    return remaining > 0 ? remaining : 0;
  }
  const expiry = Date.now() + fallbackSeconds * 1000;
  sessionStorage.setItem(key, String(expiry));
  return fallbackSeconds;
};

const maskEmail = (email) => {
  if (!email || !email.includes("@")) return email;
  const [name, domain] = email.split("@");
  if (name.length <= 2) return `${name[0]}***@${domain}`;
  return `${name.slice(0, 2)}${"*".repeat(Math.min(name.length - 2, 5))}@${domain}`;
};

const formatTime = (sec) => {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
};

export const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useSelector((state) => state.authReducer);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const stateEmail = location.state?.email || "";
  const savedEmail =
    stateEmail || sessionStorage.getItem(STORAGE_KEYS.email) || "";
  const hasSavedEmail = Boolean(savedEmail);

  const [email, setEmail] = useState(savedEmail);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [wordIdx, setWordIdx] = useState(0);
  const [resending, setResending] = useState(false);
  const inputsRef = useRef([]);

  const [otpTimer, setOtpTimer] = useState(() =>
    getRemainingSeconds(STORAGE_KEYS.otpExpiry, OTP_VALID_SECONDS),
  );
  const [resendTimer, setResendTimer] = useState(() =>
    getRemainingSeconds(STORAGE_KEYS.resendExpiry, RESEND_COOLDOWN_SECONDS),
  );

  useEffect(() => {
    if (stateEmail) {
      sessionStorage.setItem(STORAGE_KEYS.email, stateEmail);
      setEmail(stateEmail);
    }
  }, [stateEmail]);

  useEffect(() => {
    const id = setInterval(
      () => setWordIdx((i) => (i + 1) % WORDS.length),
      2600,
    );
    return () => clearInterval(id);
  }, []);

  // 10-min OTP validity countdown
  useEffect(() => {
    if (otpTimer <= 0) return;
    const id = setInterval(() => {
      const expiry = Number(sessionStorage.getItem(STORAGE_KEYS.otpExpiry));
      const remaining = Math.ceil((expiry - Date.now()) / 1000);
      setOtpTimer(remaining > 0 ? remaining : 0);
    }, 1000);
    return () => clearInterval(id);
  }, [otpTimer]);

  // 1-min Resend button cooldown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setInterval(() => {
      const expiry = Number(sessionStorage.getItem(STORAGE_KEYS.resendExpiry));
      const remaining = Math.ceil((expiry - Date.now()) / 1000);
      setResendTimer(remaining > 0 ? remaining : 0);
    }, 1000);
    return () => clearInterval(id);
  }, [resendTimer]);

  const clearResetStorage = () => {
    sessionStorage.removeItem(STORAGE_KEYS.email);
    sessionStorage.removeItem(STORAGE_KEYS.otpExpiry);
    sessionStorage.removeItem(STORAGE_KEYS.resendExpiry);
  };

  const handleDigitChange = (idx, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...digits];
    next[idx] = value.slice(-1);
    setDigits(next);

    if (errors.otp) setErrors((prev) => ({ ...prev, otp: "" }));

    if (value && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    if (errors.otp) setErrors((prev) => ({ ...prev, otp: "" }));
    const focusIdx = Math.min(pasted.length, 5);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleResendOtp = async () => {
    const emailClean = (stateEmail || email).trim();
    if (!emailClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setErrors((prev) => ({ ...prev, email: "Enter a valid email address" }));
      return toast.error("Please enter a valid email first");
    }

    try {
      setResending(true);
      const res = await dispatch(
        forgotPasswordThunk({ email: emailClean }),
      ).unwrap();
      toast.success(res.message || "New reset OTP sent to your email!");

      const newOtpExpiry = Date.now() + OTP_VALID_SECONDS * 1000;
      const newResendExpiry = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
      sessionStorage.setItem(STORAGE_KEYS.email, emailClean);
      sessionStorage.setItem(STORAGE_KEYS.otpExpiry, String(newOtpExpiry));
      sessionStorage.setItem(
        STORAGE_KEYS.resendExpiry,
        String(newResendExpiry),
      );

      setOtpTimer(OTP_VALID_SECONDS);
      setResendTimer(RESEND_COOLDOWN_SECONDS);
      setDigits(["", "", "", "", "", ""]);
      setErrors((prev) => ({ ...prev, otp: "" }));
      inputsRef.current[0]?.focus();
    } catch (err) {
      toast.error(err || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    const emailClean = (stateEmail || email).trim();

    if (!emailClean) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      newErrors.email = "Enter a valid email address";
    }

    const otp = digits.join("");
    if (otpTimer <= 0) {
      newErrors.otp = "OTP expired. Please resend a new OTP";
    } else if (otp.length !== 6) {
      newErrors.otp = "Please enter all 6 digits";
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted errors");
      return;
    }

    try {
      const otp = digits.join("");
      const res = await dispatch(
        resetPasswordThunk({
          email: (stateEmail || email).trim(),
          otp,
          newPassword,
        }),
      ).unwrap();
      clearResetStorage();
      toast.success(res.message || "Password reset successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(err || "Invalid or expired OTP");
    }
  };

  const inputClass = (hasErr) =>
    `fb-input w-full rounded-2xl border py-3.5 pl-12 pr-11 text-sm outline-none transition-all duration-300 ${
      hasErr
        ? "border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.18)]"
        : "focus:border-amber-400 focus:shadow-[0_0_0_4px_rgba(251,191,36,0.2)]"
    } ${
      isDark
        ? "border-white/20 bg-white/10 text-white placeholder:text-white/35 focus:bg-white/15"
        : "border-orange-900/15 bg-white/75 text-slate-900 placeholder:text-slate-400 focus:bg-white"
    }`;

  return (
    <div
      className={`relative flex min-h-screen items-center justify-center overflow-hidden p-4 transition-colors duration-500 ${
        isDark ? "fb-sky-dark text-white" : "fb-sky-light text-slate-900"
      }`}
    >
      <style>{`
        @keyframes fbSky {
          0%   { background-position: 50% 0%; }
          50%  { background-position: 50% 100%; }
          100% { background-position: 50% 0%; }
        }
        @keyframes fbSunRise {
          0%,100% { transform: translate(-50%, 18%) scale(1); opacity: .85; }
          50%     { transform: translate(-50%, 0%) scale(1.08); opacity: 1; }
        }
        @keyframes fbTwinkle {
          0%,100% { opacity: .15; transform: scale(.6); }
          50%     { opacity: 1; transform: scale(1.3); }
        }
        @keyframes fbCardIn {
          0%   { opacity: 0; transform: translateY(36px) scale(.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fbItemIn {
          0%   { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fbWord {
          0%   { opacity: 0; transform: translateY(14px); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes fbDash { to { stroke-dashoffset: -60; } }
        @keyframes fbSweep {
          0%   { transform: translateX(-130%) skewX(-20deg); }
          100% { transform: translateX(260%) skewX(-20deg); }
        }
        @keyframes fbPing {
          0%   { transform: scale(1); opacity: .7; }
          100% { transform: scale(2.6); opacity: 0; }
        }
        @keyframes fbLogoFloat {
          0%,100% { transform: translateY(0) rotate(-2deg); }
          50%     { transform: translateY(-6px) rotate(2deg); }
        }
        @keyframes fbCardGlowDark {
          0%,100% { box-shadow: 0 25px 80px -20px rgba(251,146,60,.35), 0 0 0 1px rgba(255,255,255,.12) inset; }
          50%     { box-shadow: 0 25px 100px -15px rgba(244,63,94,.45), 0 0 0 1px rgba(255,255,255,.18) inset; }
        }
        @keyframes fbCardGlowLight {
          0%,100% { box-shadow: 0 24px 60px -20px rgba(249,115,22,.28), 0 0 0 1px rgba(255,255,255,.7) inset; }
          50%     { box-shadow: 0 24px 70px -15px rgba(244,63,94,.32), 0 0 0 1px rgba(255,255,255,.9) inset; }
        }

        .fb-sky-dark {
          background: linear-gradient(180deg, #120a2e 0%, #3b1a5a 30%, #b4376b 62%, #f97316 85%, #fbbf24 100%);
          background-size: 100% 220%;
          animation: fbSky 24s ease-in-out infinite;
        }
        .fb-sky-light {
          background: linear-gradient(180deg, #dbeafe 0%, #fce7f3 38%, #fed7aa 74%, #fde68a 100%);
          background-size: 100% 220%;
          animation: fbSky 24s ease-in-out infinite;
        }
        .fb-sun { animation: fbSunRise 9s ease-in-out infinite; }
        .fb-star { animation: fbTwinkle 3s ease-in-out infinite; }
        .fb-card-in { animation: fbCardIn .8s cubic-bezier(.22,1,.36,1) forwards; }
        .fb-card-dark { animation: fbCardGlowDark 6s ease-in-out infinite; }
        .fb-card-light { animation: fbCardGlowLight 6s ease-in-out infinite; }
        .fb-item { opacity: 0; animation: fbItemIn .55s cubic-bezier(.22,1,.36,1) forwards; }
        .fb-word { display: inline-block; animation: fbWord .6s cubic-bezier(.22,1,.36,1) forwards; }
        .fb-cable { stroke-dasharray: 8 12; animation: fbDash 2.2s linear infinite; }
        .fb-ping { animation: fbPing 2s ease-out infinite; }
        .fb-logo { animation: fbLogoFloat 5s ease-in-out infinite; }

        .fb-btn { position: relative; overflow: hidden; }
        .fb-btn::after {
          content: ""; position: absolute; inset: 0; width: 40%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent);
          transform: translateX(-130%) skewX(-20deg);
          pointer-events: none;
        }
        .fb-btn:hover::after { animation: fbSweep .8s ease forwards; }

        .fb-input { caret-color: #f59e0b; }
        .fb-input:-webkit-autofill {
          -webkit-text-fill-color: ${isDark ? "#fff" : "#0f172a"};
          box-shadow: 0 0 0 1000px ${isDark ? "rgba(70, 25, 90, .95)" : "rgba(255, 255, 255, .95)"} inset;
          transition: background-color 9999s ease-in-out 0s;
        }

        @media (prefers-reduced-motion: reduce) {
          .fb-sky-dark, .fb-sky-light, .fb-sun, .fb-star, .fb-card-dark, .fb-card-light, .fb-cable, .fb-ping, .fb-logo, .fb-word { animation: none; }
        }
      `}</style>

      {/* Top-Left Back & Home Buttons */}
      <div className="fixed left-4 top-4 sm:left-6 sm:top-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 ${
            isDark
              ? "border-white/20 bg-white/10 text-white hover:border-amber-300/60 hover:bg-white/15"
              : "border-orange-900/15 bg-white/80 text-slate-800 shadow-sm hover:border-orange-400 hover:bg-white"
          }`}
        >
          <ArrowLeft
            size={15}
            className="text-orange-500 transition-transform duration-300 group-hover:-translate-x-0.5"
          />
          <span>Back</span>
        </button>

        <Link
          to="/"
          aria-label="Go to home"
          className={`group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 ${
            isDark
              ? "border-white/20 bg-white/10 text-white hover:border-amber-300/60 hover:bg-white/15"
              : "border-orange-900/15 bg-white/80 text-slate-800 shadow-sm hover:border-orange-400 hover:bg-white"
          }`}
        >
          <Home
            size={15}
            className="text-orange-500 transition-transform duration-300 group-hover:scale-110"
          />
          <span>Home</span>
        </Link>
      </div>

      {/* ================= BACKGROUND ================= */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {isDark &&
          STARS.map((s, i) => (
            <span
              key={i}
              className="fb-star absolute h-1.5 w-1.5 rounded-full bg-white"
              style={{ left: s.l, top: s.t, animationDelay: `${s.d}s` }}
            />
          ))}

        <div
          className="fb-sun absolute bottom-0 left-1/2 h-[520px] w-[520px] rounded-full"
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(255,237,160,.95) 0%, rgba(251,191,36,.6) 28%, rgba(249,115,22,.25) 55%, transparent 72%)"
              : "radial-gradient(circle, rgba(255,255,255,.95) 0%, rgba(253,224,71,.7) 30%, rgba(251,146,60,.28) 58%, transparent 75%)",
            filter: "blur(6px)",
          }}
        />

        <svg
          className="absolute bottom-0 left-0 h-[46vh] w-full"
          viewBox="0 0 1440 400"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fbCable" x1="0" x2="1">
              <stop offset="0%" stopColor={isDark ? "#fde68a" : "#f59e0b"} />
              <stop offset="50%" stopColor={isDark ? "#ffffff" : "#f97316"} />
              <stop offset="100%" stopColor={isDark ? "#fda4af" : "#f43f5e"} />
            </linearGradient>
            <filter id="fbGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M0 330 Q200 250 420 320 T860 310 T1440 300 L1440 400 L0 400Z"
            fill={isDark ? "#2a0f3d" : "#f59e0b"}
            opacity={isDark ? ".55" : ".22"}
          />

          <g
            stroke={isDark ? "rgba(255,255,255,.35)" : "rgba(180,83,9,.32)"}
            strokeWidth="1.5"
          >
            <line x1="304" y1="253" x2="304" y2="300" />
            <line x1="408" y1="217" x2="408" y2="300" />
            <line x1="512" y1="191" x2="512" y2="300" />
            <line x1="616" y1="175" x2="616" y2="300" />
            <line x1="720" y1="170" x2="720" y2="300" />
            <line x1="824" y1="175" x2="824" y2="300" />
            <line x1="928" y1="191" x2="928" y2="300" />
            <line x1="1032" y1="217" x2="1032" y2="300" />
            <line x1="1136" y1="253" x2="1136" y2="300" />
          </g>

          <line
            x1="150"
            y1="300"
            x2="1290"
            y2="300"
            stroke={isDark ? "rgba(255,255,255,.55)" : "rgba(180,83,9,.5)"}
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            id="fbArch"
            d="M200 300 Q720 40 1240 300"
            fill="none"
            stroke="url(#fbCable)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#fbGlow)"
          />
          <path
            className="fb-cable"
            d="M200 300 Q720 40 1240 300"
            fill="none"
            stroke={isDark ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.9)"}
            strokeWidth="1.5"
          />

          {[0, 1.1, 2.2, 3.3, 4.4].map((delay, i) => (
            <circle
              key={i}
              r={i % 2 ? 5 : 7}
              fill={isDark ? "#fff7cc" : "#fb923c"}
              filter="url(#fbGlow)"
            >
              <animateMotion
                dur="5.5s"
                begin={`${delay}s`}
                repeatCount="indefinite"
                rotate="auto"
              >
                <mpath href="#fbArch" />
              </animateMotion>
            </circle>
          ))}
          {[0, 2.2].map((delay, i) => (
            <circle
              key={`d${i}`}
              r="4"
              fill={isDark ? "#fecdd3" : "#f43f5e"}
              filter="url(#fbGlow)"
            >
              <animateMotion
                dur="6s"
                begin={`${delay}s`}
                repeatCount="indefinite"
                path="M1290 300 L150 300"
              />
            </circle>
          ))}

          <path
            d="M0 400 L0 285 Q110 245 230 295 L260 400Z"
            fill={isDark ? "#14071f" : "#7c2d12"}
            opacity={isDark ? "1" : ".85"}
          />
          <path
            d="M1440 400 L1440 285 Q1330 245 1210 295 L1180 400Z"
            fill={isDark ? "#14071f" : "#7c2d12"}
            opacity={isDark ? "1" : ".85"}
          />
          <rect
            x="0"
            y="372"
            width="1440"
            height="28"
            fill={isDark ? "#14071f" : "#7c2d12"}
            opacity={isDark ? "1" : ".85"}
          />

          <g fill="#fcd34d" opacity=".9">
            <rect x="70" y="318" width="6" height="8" rx="1" />
            <rect x="110" y="326" width="6" height="8" rx="1" />
            <rect x="1328" y="318" width="6" height="8" rx="1" />
            <rect x="1368" y="326" width="6" height="8" rx="1" />
          </g>
        </svg>
      </div>

      {/* ================= CARD ================= */}
      <div className="fb-card-in relative z-10 w-full max-w-[420px]">
        <div
          className={`relative rounded-[28px] border p-7 backdrop-blur-2xl transition-colors duration-500 sm:p-9 ${
            isDark
              ? "fb-card-dark border-white/20 bg-[#2a0f3d]/55 text-white"
              : "fb-card-light border-white/70 bg-white/75 text-slate-900"
          }`}
        >
          {/* top glow line */}
          <div className="pointer-events-none absolute inset-x-12 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

          {/* Header */}
          <div
            style={{ animationDelay: "120ms" }}
            className="fb-item mb-6 flex flex-col items-center text-center"
          >
            <div className="relative mb-4 block">
              <span className="fb-ping pointer-events-none absolute inset-0 rounded-2xl bg-amber-300/40" />
              <div className="fb-logo relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 text-white shadow-[0_10px_30px_-5px_rgba(251,146,60,.7)]">
                <KeyRound size={28} />
              </div>
            </div>

            <div
              className={`mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                isDark
                  ? "border-white/20 bg-white/10 text-amber-200"
                  : "border-orange-300/60 bg-orange-50 text-orange-700"
              }`}
            >
              <Heart size={12} className="fill-rose-500 text-rose-500" />
              FoodBridge
            </div>

            <h1 className="text-[26px] font-black leading-tight tracking-tight sm:text-3xl">
              <span
                key={wordIdx}
                className={`fb-word bg-gradient-to-r bg-clip-text text-transparent ${
                  isDark
                    ? "from-amber-200 via-orange-300 to-rose-300"
                    : "from-amber-600 via-orange-600 to-rose-600"
                }`}
              >
                {WORDS[wordIdx]}
              </span>
            </h1>
            <p
              className={`mt-2 text-sm ${
                isDark ? "text-white/65" : "text-slate-600"
              }`}
            >
              Enter the 6-digit OTP sent to{" "}
              <span
                className={`font-bold ${
                  isDark ? "text-amber-200" : "text-orange-700"
                }`}
              >
                {hasSavedEmail ? maskEmail(email) : "your email"}
              </span>
            </p>
          </div>

          {/* 10-Min Validity Timer & Resend Row */}
          <div
            style={{ animationDelay: "180ms" }}
            className={`fb-item mb-5 flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs ${
              isDark
                ? "border-white/15 bg-white/10"
                : "border-orange-200/80 bg-orange-50/70"
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <Clock
                size={14}
                className={
                  otpTimer <= 60
                    ? "text-rose-400"
                    : isDark
                      ? "text-amber-300"
                      : "text-orange-600"
                }
              />
              {otpTimer > 0 ? (
                <span>
                  Valid for{" "}
                  <span
                    className={`font-mono font-bold ${
                      otpTimer <= 60
                        ? "text-rose-400"
                        : isDark
                          ? "text-amber-200"
                          : "text-orange-700"
                    }`}
                  >
                    {formatTime(otpTimer)}
                  </span>
                </span>
              ) : (
                <span className="font-bold text-rose-400">OTP Expired</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendTimer > 0 || resending}
              className={`inline-flex items-center gap-1.5 font-bold transition-all ${
                resendTimer > 0 || resending
                  ? "cursor-not-allowed opacity-50"
                  : isDark
                    ? "cursor-pointer text-amber-300 hover:text-rose-300"
                    : "cursor-pointer text-orange-600 hover:text-rose-600"
              }`}
            >
              <RotateCw size={13} className={resending ? "animate-spin" : ""} />
              {resending
                ? "Sending..."
                : resendTimer > 0
                  ? `Resend in ${resendTimer}s`
                  : "Resend OTP"}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {!hasSavedEmail && (
              <div style={{ animationDelay: "220ms" }} className="fb-item">
                <div className="group relative">
                  <Mail
                    size={18}
                    className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-amber-500 ${
                      isDark ? "text-white/45" : "text-slate-400"
                    }`}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email)
                        setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    placeholder="Enter registered email"
                    className={inputClass(errors.email)}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 pl-2 text-[11px] font-medium text-rose-400">
                    {errors.email}
                  </p>
                )}
              </div>
            )}

            {/* 6 OTP Boxes */}
            <div style={{ animationDelay: "260ms" }} className="fb-item">
              <div onPaste={handlePaste} className="flex justify-between gap-2">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputsRef.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className={`h-13 w-11 sm:h-14 sm:w-12 rounded-2xl border text-center text-xl font-black outline-none transition-all duration-200 ${
                      errors.otp
                        ? "border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.18)]"
                        : "focus:border-amber-400 focus:scale-105 focus:shadow-[0_0_0_4px_rgba(251,191,36,0.2)]"
                    } ${
                      isDark
                        ? "border-white/20 bg-white/10 text-white focus:bg-white/15"
                        : "border-orange-900/15 bg-white/80 text-slate-900 focus:bg-white"
                    }`}
                  />
                ))}
              </div>
              {errors.otp && (
                <p className="mt-2 text-center text-[11px] font-medium text-rose-400">
                  {errors.otp}
                </p>
              )}
            </div>

            {/* New Password */}
            <div style={{ animationDelay: "310ms" }} className="fb-item">
              <div className="group relative">
                <Lock
                  size={18}
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-amber-500 ${
                    isDark ? "text-white/45" : "text-slate-400"
                  }`}
                />
                <input
                  type={showPass ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (errors.newPassword)
                      setErrors((prev) => ({ ...prev, newPassword: "" }));
                  }}
                  placeholder="New password"
                  className={inputClass(errors.newPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-colors ${
                    isDark
                      ? "text-white/45 hover:text-amber-300"
                      : "text-slate-400 hover:text-orange-500"
                  }`}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="mt-1.5 pl-2 text-[11px] font-medium text-rose-400">
                  {errors.newPassword}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div style={{ animationDelay: "350ms" }} className="fb-item">
              <div className="group relative">
                <Lock
                  size={18}
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-amber-500 ${
                    isDark ? "text-white/45" : "text-slate-400"
                  }`}
                />
                <input
                  type={showConfirmPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword)
                      setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                  }}
                  placeholder="Confirm new password"
                  className={inputClass(errors.confirmPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-colors ${
                    isDark
                      ? "text-white/45 hover:text-amber-300"
                      : "text-slate-400 hover:text-orange-500"
                  }`}
                >
                  {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 pl-2 text-[11px] font-medium text-rose-400">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit */}
            <div style={{ animationDelay: "400ms" }} className="fb-item pt-1">
              <button
                type="submit"
                disabled={loading || otpTimer <= 0}
                className="fb-btn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-4 text-sm font-extrabold text-white shadow-[0_14px_34px_-8px_rgba(249,115,22,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-8px_rgba(244,63,94,0.75)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <>
                    <span>Reset Password</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1.5"
                    />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div
            style={{ animationDelay: "460ms" }}
            className="fb-item mt-6 text-center"
          >
            <Link
              to="/login"
              className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors ${
                isDark
                  ? "text-amber-300 hover:text-rose-300"
                  : "text-orange-600 hover:text-rose-600"
              }`}
            >
              <ArrowLeft size={15} />
              Back to Login
            </Link>
            <p
              className={`mt-3 flex items-center justify-center gap-1.5 text-[11px] ${
                isDark ? "text-white/40" : "text-slate-400"
              }`}
            >
              <ShieldCheck size={13} />
              OTP is valid for 10 minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
