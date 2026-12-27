import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ChevronDown, User } from "lucide-react";
import { SlideBar } from "../SlideBar/SlideBar";
import { useTheme } from "../../../Context/ThemeContext";

export const Auth = () => {
  const { user, isAuthorized } = useSelector((state) => state.authReducer);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isOpen, setIsOpen] = useState(false);
  const [failedSrc, setFailedSrc] = useState("");

  if (!isAuthorized || !user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          to="/login"
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 ${
            isDark
              ? "text-white/80 hover:bg-white/10 hover:text-amber-200"
              : "text-slate-700 hover:bg-orange-50 hover:text-orange-600"
          }`}
        >
          Login
        </Link>
        <Link
          to="/register"
          className="rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_-6px_rgba(249,115,22,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-6px_rgba(244,63,94,0.7)] active:translate-y-0 active:scale-95"
        >
          Get Started
        </Link>
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0] || "Account";

  // profileImage string ho ya { url } object, dono chalega
  const imageSrc =
    typeof user.profileImage === "string"
      ? user.profileImage
      : user.profileImage?.url;

  const showImage = imageSrc && imageSrc !== failedSrc;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open account menu"
        className={`group flex cursor-pointer items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3 transition-all duration-200 active:scale-95 ${
          isDark
            ? "border-white/15 bg-white/10 text-white hover:border-amber-300/60 hover:bg-white/15"
            : "border-orange-200/80 bg-orange-50/80 text-slate-900 hover:border-orange-400 hover:bg-white"
        }`}
      >
        {showImage ? (
          <img
            src={imageSrc}
            alt={firstName}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(imageSrc)}
            className="h-7 w-7 rounded-lg object-cover ring-2 ring-amber-400/60 transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <User size={16} />
          </div>
        )}
        <span className="hidden max-w-[90px] truncate text-sm font-semibold sm:inline">
          {firstName}
        </span>
        <ChevronDown
          size={14}
          className={`hidden transition-transform duration-300 sm:inline ${
            isDark ? "text-amber-200/70" : "text-orange-600/70"
          } ${isOpen ? "rotate-180 text-orange-500" : ""}`}
        />
      </button>

      <SlideBar isOpen={isOpen} onClose={() => setIsOpen(false)} user={user} />
    </>
  );
};
