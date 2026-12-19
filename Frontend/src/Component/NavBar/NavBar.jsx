import React from "react";
import { Link, useLocation } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";
import { Auth } from "./Auth/Auth";
import { ThemeToggle } from "../Theme/ThemeToggle";
import { useTheme } from "../../Context/ThemeContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/donations", label: "Donations" },
  { to: "/about", label: "About" },
];

export const NavBar = () => {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
        isDark
          ? "border-white/10 bg-[#1b0b33]/85 text-white shadow-[0_8px_30px_-10px_rgba(249,115,22,0.18)]"
          : "border-orange-200/70 bg-white/80 text-slate-900 shadow-[0_8px_30px_-12px_rgba(249,115,22,0.18)]"
      }`}
    >
      {/* top thin sunset glow line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70" />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 text-white shadow-[0_8px_20px_-6px_rgba(249,115,22,0.65)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
            <UtensilsCrossed size={20} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight">
              Food
              <span
                className={`bg-gradient-to-r bg-clip-text text-transparent ${
                  isDark
                    ? "from-amber-200 via-orange-300 to-rose-300"
                    : "from-amber-600 via-orange-600 to-rose-600"
                }`}
              >
                Bridge
              </span>
            </span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider ${
                isDark ? "text-amber-200/55" : "text-orange-700/60"
              }`}
            >
              Rescue • Share
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav
          className={`hidden items-center gap-1 rounded-2xl border p-1 md:flex ${
            isDark
              ? "border-white/15 bg-white/10"
              : "border-orange-200/80 bg-orange-50/80"
          }`}
        >
          {NAV_LINKS.map(({ to, label }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`rounded-xl px-4 py-1.5 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white shadow-[0_6px_16px_-6px_rgba(249,115,22,0.6)]"
                    : isDark
                      ? "text-white/75 hover:bg-white/10 hover:text-amber-200"
                      : "text-slate-600 hover:bg-white hover:text-orange-600"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right: ThemeToggle + Auth */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Auth />
        </div>
      </div>
    </header>
  );
};
