import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  X,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  PlusCircle,
  HeartHandshake,
  Users,
  ClipboardList,
  ShieldCheck,
  Search,
  ChevronRight,
  Award,
  BarChart3,
  Bell,
  Heart,
  UtensilsCrossed,
  Inbox,
  Truck,
  History,
  BadgeCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { logoutThunk } from "../../../Store/Auth/AuthApi";
import { useTheme } from "../../../Context/ThemeContext";

const SUNSET_ACCENT = {
  heroDark: "from-[#3b1a5a] via-[#b4376b] to-[#f97316]",
  heroLight: "from-amber-400 via-orange-500 to-rose-500",
  tileDark:
    "bg-white/10 text-amber-300 group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-rose-500 group-hover:text-white",
  tileLight:
    "bg-orange-100 text-orange-600 group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-rose-500 group-hover:text-white",
  tileActive:
    "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white",
  bar: "bg-gradient-to-b from-amber-400 via-orange-500 to-rose-500",
  activeRowDark: "bg-white/12 text-amber-200",
  activeRowLight: "bg-orange-100/90 text-orange-700",
  hoverTextDark: "group-hover:text-amber-300",
  hoverTextLight: "group-hover:text-orange-600",
};

const ROLE_CONFIG = {
  donor: {
    label: "Donor",
    links: [
      { to: "/donor/dashboard", label: "Dashboard", icon: LayoutDashboard },
      {
        to: "/donor/manage-food",
        label: "Manage My Food",
        icon: UtensilsCrossed,
      },
      { to: "/donor/requests", label: "NGO Requests", icon: Inbox },
      { to: "/donor/pickup-schedule", label: "Track Pickups", icon: Truck },
      { to: "/donor/my-donations", label: "Donation History", icon: History },
      { to: "/donor/impact", label: "My Impact", icon: Award },
    ],
  },
  ngo: {
    label: "NGO Partner",
    links: [
      { to: "/ngo/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/ngo/available-food", label: "Find Food", icon: Search },
      {
        to: "/ngo/my-requests",
        label: "My Food Requests",
        icon: HeartHandshake,
      },
      { to: "/ngo/pickups", label: "Pickup Food", icon: Truck },
      {
        to: "/ngo/distribution",
        label: "Record Food Distribution",
        icon: UtensilsCrossed,
      },
      { to: "/ngo/history", label: "Received Food History", icon: History },
    ],
  },
  admin: {
    label: "Admin",
    links: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/verify-ngos", label: "Verify NGOs", icon: BadgeCheck },
      { to: "/admin/users", label: "Manage Users", icon: Users },
      {
        to: "/admin/donations",
        label: "Manage Donations",
        icon: ClipboardList,
      },
      { to: "/admin/analytics", label: "Reports & Analytics", icon: BarChart3 },
      { to: "/admin/alerts", label: "Send Notifications", icon: Bell },
    ],
  },
};

const ACCOUNT_LINKS = [
  {
    to: "/profile",
    label: "My Profile",
    icon: User,
    hover: "group-hover:scale-110",
  },
  {
    to: "/settings",
    label: "Settings",
    icon: Settings,
    hover: "group-hover:rotate-90",
  },
];

export const SlideBar = ({ isOpen, onClose, user }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
      const timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, 260);
      return () => clearTimeout(timer);
    }
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      onClose();
    }, 240);
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutThunk()).unwrap();
      toast.success("Logged out successfully");
      handleClose();
      navigate("/login");
    } catch (err) {
      toast.error(err || "Logout failed");
    }
  };

  if (!mounted) return null;

  const roleKey = user?.role?.toLowerCase() || "donor";
  const currentRole = ROLE_CONFIG[roleKey] || ROLE_CONFIG.donor;
  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";
  const isActive = (to) => location.pathname.startsWith(to);
  const menuEnd = 180 + currentRole.links.length * 60;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex justify-end">
      <style>{`
        @keyframes fbsDrawerIn {
          0%   { transform: translateX(100%); opacity: .6; }
          70%  { transform: translateX(-10px); opacity: 1; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes fbsDrawerOut {
          0%   { transform: translateX(0); opacity: 1; }
          100% { transform: translateX(100%); opacity: .5; }
        }
        @keyframes fbsBackdropIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fbsBackdropOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fbsItemIn {
          0%   { opacity: 0; transform: translateX(26px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes fbsPopIn {
          0%   { opacity: 0; transform: scale(.85) translateY(10px); }
          65%  { opacity: 1; transform: scale(1.03) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fbsBlobA {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(24px,18px) scale(1.2); }
        }
        @keyframes fbsBlobB {
          0%,100% { transform: translate(0,0) scale(1); }
          50%     { transform: translate(-22px,-14px) scale(1.15); }
        }
        @keyframes fbsRing { to { transform: rotate(360deg); } }
        @keyframes fbsFloat {
          0%,100% { transform: translateY(0); }
          50%     { transform: translateY(-4px); }
        }
        @keyframes fbsBeat {
          0%,100% { transform: scale(1); }
          20%     { transform: scale(1.3); }
          40%     { transform: scale(1); }
          60%     { transform: scale(1.2); }
        }
        @keyframes fbsShine {
          0%   { transform: translateX(-120%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        @keyframes fbsDot {
          0%,100% { box-shadow: 0 0 0 0 currentColor; opacity: 1; }
          50%     { box-shadow: 0 0 0 5px transparent; opacity: .7; }
        }

        .fbs-drawer-in  { animation: fbsDrawerIn .45s cubic-bezier(.22,1,.36,1) forwards; }
        .fbs-drawer-out { animation: fbsDrawerOut .25s cubic-bezier(.4,0,1,1) forwards; }
        .fbs-bd-in  { animation: fbsBackdropIn .28s ease-out forwards; }
        .fbs-bd-out { animation: fbsBackdropOut .24s ease-in forwards; }
        .fbs-item { opacity: 0; animation: fbsItemIn .4s cubic-bezier(.22,1,.36,1) forwards; }
        .fbs-pop  { opacity: 0; animation: fbsPopIn .5s cubic-bezier(.22,1,.36,1) forwards; }
        .fbs-blob-a { animation: fbsBlobA 7s ease-in-out infinite; }
        .fbs-blob-b { animation: fbsBlobB 9s ease-in-out infinite; }
        .fbs-ring  { animation: fbsRing 5s linear infinite; }
        .fbs-float { animation: fbsFloat 4s ease-in-out infinite; }
        .fbs-heart { animation: fbsBeat 2s ease-in-out infinite; }
        .fbs-live  { animation: fbsDot 2s ease-in-out infinite; }

        .fbs-row { position: relative; overflow: hidden; }
        .fbs-row::after {
          content: ""; position: absolute; inset: 0; width: 35%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent);
          transform: translateX(-120%) skewX(-18deg);
          pointer-events: none;
        }
        .fbs-row:hover::after { animation: fbsShine .7s ease forwards; }

        .fbs-scroll::-webkit-scrollbar { width: 4px; }
        .fbs-scroll::-webkit-scrollbar-thumb {
          background: ${isDark ? "rgba(251,191,36,.35)" : "rgba(249,115,22,.35)"};
          border-radius: 99px;
        }

        @media (prefers-reduced-motion: reduce) {
          .fbs-blob-a, .fbs-blob-b, .fbs-ring, .fbs-float, .fbs-heart, .fbs-live { animation: none; }
        }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={`fixed inset-0 backdrop-blur-sm ${
          isDark ? "bg-[#120a2e]/70" : "bg-orange-950/30"
        } ${closing ? "fbs-bd-out" : "fbs-bd-in"}`}
      />

      {/* Drawer */}
      <aside
        className={`relative z-10 flex h-screen w-80 max-w-[88vw] flex-col overflow-hidden shadow-2xl backdrop-blur-2xl transition-colors duration-300 ${
          isDark
            ? "border-l border-white/15 bg-[#1b0b33]/95 text-white"
            : "border-l border-orange-200/70 bg-gradient-to-b from-white via-[#fff7ed] to-[#fef3c7]/60 text-slate-900"
        } ${closing ? "fbs-drawer-out" : "fbs-drawer-in"}`}
      >
        {/* ================= HERO ================= */}
        <div
          className={`relative shrink-0 overflow-hidden bg-gradient-to-br px-5 pb-14 pt-4 text-white ${
            isDark ? SUNSET_ACCENT.heroDark : SUNSET_ACCENT.heroLight
          }`}
        >
          <div className="fbs-blob-a pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-300/30 blur-2xl" />
          <div className="fbs-blob-b pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-rose-500/30 blur-2xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[.08] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 backdrop-blur-md">
              <span className="fbs-live h-1.5 w-1.5 rounded-full bg-amber-200 text-amber-200" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Account Menu
              </span>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close sidebar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/15 backdrop-blur-md transition-all duration-300 hover:rotate-90 hover:bg-white/30 active:scale-90"
            >
              <X size={16} />
            </button>
          </div>

          <div
            className="fbs-pop relative z-10 mt-5 flex items-center gap-4"
            style={{ animationDelay: "100ms" }}
          >
            <div className="fbs-float relative h-[68px] w-[68px] shrink-0">
              <div
                className="fbs-ring pointer-events-none absolute -inset-1 rounded-[20px]"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0 55%, rgba(253,224,71,.95) 80%, transparent 100%)",
                }}
              />
              <div className="absolute inset-0 rounded-2xl bg-white/20" />
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user?.name || "User"}
                  className="relative h-full w-full rounded-2xl object-cover ring-2 ring-white/70"
                />
              ) : (
                <div className="relative flex h-full w-full items-center justify-center rounded-2xl bg-white/25 text-3xl font-black backdrop-blur-md ring-2 ring-white/70">
                  {initial}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-amber-300 ring-[3px] ring-white" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-extrabold leading-tight">
                {user?.name || "Guest"}
              </p>
              <p className="mb-2 truncate text-xs text-white/80">
                {user?.email}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">
                <ShieldCheck size={11} />
                {currentRole.label}
              </span>
            </div>
          </div>

          <svg
            className={`pointer-events-none absolute -bottom-px left-0 w-full transition-colors duration-300 ${
              isDark ? "text-[#1b0b33]" : "text-white"
            }`}
            viewBox="0 0 320 28"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 28 V14 Q40 0 80 12 T160 14 T240 10 T320 14 V28Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* ================= MENU ================= */}
        <nav className="fbs-scroll -mt-3 flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          <p
            className={`fbs-item px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[.18em] ${
              isDark ? "text-amber-200/50" : "text-orange-700/60"
            }`}
            style={{ animationDelay: "140ms" }}
          >
            {currentRole.label} Menu
          </p>

          {currentRole.links.map(({ to, label, icon: Icon }, idx) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={handleClose}
                style={{ animationDelay: `${180 + idx * 60}ms` }}
                className={`fbs-item fbs-row group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition-all duration-300 hover:translate-x-1 active:scale-[.98] ${
                  active
                    ? isDark
                      ? SUNSET_ACCENT.activeRowDark
                      : SUNSET_ACCENT.activeRowLight
                    : isDark
                      ? "text-white/80 hover:bg-white/10 hover:text-white"
                      : "text-slate-700 hover:bg-orange-50"
                }`}
              >
                <span
                  className={`absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full transition-all duration-300 ${
                    SUNSET_ACCENT.bar
                  } ${active ? "h-6" : "h-0 group-hover:h-5"}`}
                />

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                    active
                      ? SUNSET_ACCENT.tileActive
                      : isDark
                        ? SUNSET_ACCENT.tileDark
                        : SUNSET_ACCENT.tileLight
                  }`}
                >
                  <Icon size={17} />
                </div>

                <span className="flex-1 truncate">{label}</span>

                {active ? (
                  <span
                    className={`h-2 w-2 rounded-full ${SUNSET_ACCENT.bar}`}
                  />
                ) : (
                  <ChevronRight
                    size={15}
                    className={`transition-all duration-300 group-hover:translate-x-1 ${
                      isDark
                        ? `text-white/25 ${SUNSET_ACCENT.hoverTextDark}`
                        : `text-orange-300 ${SUNSET_ACCENT.hoverTextLight}`
                    }`}
                  />
                )}
              </Link>
            );
          })}

          {/* divider */}
          <div
            className="fbs-item flex items-center gap-3 px-2 py-3"
            style={{ animationDelay: `${menuEnd}ms` }}
          >
            <span
              className={`h-px flex-1 bg-gradient-to-r from-transparent ${
                isDark ? "to-white/15" : "to-orange-200"
              }`}
            />
            <span
              className={`text-[10px] font-bold uppercase tracking-[.18em] ${
                isDark ? "text-amber-200/45" : "text-orange-700/50"
              }`}
            >
              Account
            </span>
            <span
              className={`h-px flex-1 bg-gradient-to-l from-transparent ${
                isDark ? "to-white/15" : "to-orange-200"
              }`}
            />
          </div>

          {ACCOUNT_LINKS.map(({ to, label, icon: Icon, hover }, idx) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={handleClose}
                style={{ animationDelay: `${menuEnd + 40 + idx * 60}ms` }}
                className={`fbs-item fbs-row group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition-all duration-300 hover:translate-x-1 active:scale-[.98] ${
                  active
                    ? isDark
                      ? SUNSET_ACCENT.activeRowDark
                      : SUNSET_ACCENT.activeRowLight
                    : isDark
                      ? "text-white/80 hover:bg-white/10 hover:text-white"
                      : "text-slate-700 hover:bg-orange-50"
                }`}
              >
                <span
                  className={`absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r-full transition-all duration-300 ${
                    SUNSET_ACCENT.bar
                  } ${active ? "h-6" : "h-0 group-hover:h-5"}`}
                />
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                    isDark
                      ? `bg-white/10 text-amber-200/80 group-hover:bg-white/15 ${SUNSET_ACCENT.hoverTextDark}`
                      : `bg-orange-100/70 text-orange-600/80 group-hover:bg-orange-100 ${SUNSET_ACCENT.hoverTextLight}`
                  }`}
                >
                  <Icon
                    size={17}
                    className={`transition-transform duration-300 ${hover}`}
                  />
                </div>
                <span className="flex-1 truncate">{label}</span>
                <ChevronRight
                  size={15}
                  className={`transition-all duration-300 group-hover:translate-x-1 ${
                    isDark
                      ? `text-white/25 ${SUNSET_ACCENT.hoverTextDark}`
                      : `text-orange-300 ${SUNSET_ACCENT.hoverTextLight}`
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* ================= FOOTER ================= */}
        <div
          className={`fbs-pop border-t p-3 transition-colors duration-300 ${
            isDark
              ? "border-white/10 bg-[#14071f]/80"
              : "border-orange-200/70 bg-white/70"
          }`}
          style={{ animationDelay: `${menuEnd + 160}ms` }}
        >
          <button
            onClick={handleLogout}
            className="fbs-row group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-3 py-3 text-sm font-extrabold text-white shadow-[0_10px_25px_-8px_rgba(249,115,22,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-8px_rgba(244,63,94,0.7)] active:scale-95"
          >
            <LogOut
              size={17}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Logout
          </button>

          <p
            className={`mt-3 flex items-center justify-center gap-1.5 text-[11px] ${
              isDark ? "text-white/40" : "text-slate-500"
            }`}
          >
            Made with
            <Heart
              size={11}
              className="fbs-heart fill-rose-500 text-rose-500"
            />
            by FoodBridge
          </p>
        </div>
      </aside>
    </div>,
    document.body,
  );
};
