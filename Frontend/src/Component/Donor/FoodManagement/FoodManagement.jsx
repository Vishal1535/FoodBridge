import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  UtensilsCrossed,
  CheckCircle2,
  Clock,
  PackageCheck,
  XCircle,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Home,
  X,
} from "lucide-react";
import { FoodCard } from "./FoodCard";
import { CreateFood } from "./CreateFood";
import { Delete } from "./Delete";
import { EditFood } from "./EditFood";
import { ThemeToggle } from "../../Theme/ThemeToggle";
import {
  openCreateFoodPopup,
  openEditFoodPopup,
  openDeleteFoodPopup,
} from "../../../Store/Donor/FoodManage/FoodSlice";
import { getMyFoodsThunk } from "../../../Store/Donor/FoodManage/FoodManageApi";
import { useTheme } from "../../../Context/ThemeContext";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "available", label: "Available" },
  { key: "claimed", label: "Claimed" },
  { key: "picked_up", label: "Picked Up" },
  { key: "expired", label: "Expired" },
  { key: "cancelled", label: "Cancelled" },
];

export const FoodManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const {
    myFoods,
    stats,
    loading,
    error,
    createFoodPopup,
    editFoodPopup,
    deleteFoodPopup,
  } = useSelector((state) => state.foodReducer);

  const [activeStatus, setActiveStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    dispatch(getMyFoodsThunk());
  }, [dispatch]);

  const filteredFoods = useMemo(() => {
    return myFoods.filter((food) => {
      const matchesStatus =
        activeStatus === "all" || food.status === activeStatus;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        food.title?.toLowerCase().includes(q) ||
        food.city?.toLowerCase().includes(q) ||
        food.category?.toLowerCase().includes(q) ||
        food.foodType?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [myFoods, activeStatus, searchQuery]);

  const statCards = [
    {
      label: "Total Listed",
      value: stats?.total || 0,
      icon: UtensilsCrossed,
      gradient: "from-amber-400 to-orange-500",
    },
    {
      label: "Available",
      value: stats?.available || 0,
      icon: Sparkles,
      gradient: "from-emerald-400 to-teal-500",
    },
    {
      label: "Claimed",
      value: stats?.claimed || 0,
      icon: Clock,
      gradient: "from-sky-400 to-blue-500",
    },
    {
      label: "Picked Up",
      value: stats?.picked_up || 0,
      icon: PackageCheck,
      gradient: "from-violet-400 to-purple-500",
    },
    {
      label: "Expired",
      value: stats?.expired || 0,
      icon: XCircle,
      gradient: "from-rose-400 to-red-500",
    },
  ];

  const navBtnClass = `inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 ${
    isDark
      ? "border-white/15 bg-white/10 text-white/85 hover:bg-white/15 hover:text-white"
      : "border-orange-200 bg-white text-slate-700 shadow-sm hover:border-orange-400 hover:text-orange-600"
  }`;

  return (
    <div
      className={`min-h-screen px-4 py-8 sm:px-6 lg:px-10 transition-colors duration-300 ${
        isDark ? "bg-[#120a2e] text-white" : "bg-orange-50/40 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ---------- Top Navigation Bar (Back & Home) ---------- */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={navBtnClass}
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className={navBtnClass}
            >
              <Home size={15} />
              <span>Home</span>
            </button>
          </div>

          <ThemeToggle />
        </div>

        {/* ---------- Header ---------- */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div
              className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isDark
                  ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                  : "border-orange-300 bg-orange-100 text-orange-700"
              }`}
            >
              <CheckCircle2 size={13} />
              Donor Dashboard
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Manage{" "}
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                My Foods
              </span>
            </h1>
            <p
              className={`mt-1 text-sm ${
                isDark ? "text-white/60" : "text-slate-600"
              }`}
            >
              Add surplus meals, track NGO claims, and manage your active
              listings.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => dispatch(getMyFoodsThunk())}
              title="Refresh list"
              className={`inline-flex cursor-pointer items-center justify-center rounded-2xl border p-3 transition-all hover:scale-105 active:scale-95 ${
                isDark
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/15"
                  : "border-orange-200 bg-white text-slate-700 shadow-sm hover:border-orange-400"
              }`}
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin text-orange-500" : ""}
              />
            </button>

            <button
              type="button"
              onClick={() => dispatch(openCreateFoodPopup())}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-5 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_-8px_rgba(249,115,22,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-8px_rgba(244,63,94,0.75)] active:translate-y-0 active:scale-95"
            >
              <Plus
                size={18}
                className="transition-transform duration-300 group-hover:rotate-90"
              />
              <span>Add Food</span>
            </button>
          </div>
        </div>

        {/* ---------- Stats Cards ---------- */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 ${
                  isDark
                    ? "border-white/10 bg-white/5 hover:border-white/20"
                    : "border-orange-100 bg-white shadow-sm hover:shadow-md"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${
                      isDark ? "text-white/60" : "text-slate-500"
                    }`}
                  >
                    {item.label}
                  </span>
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-sm`}
                  >
                    <Icon size={15} />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black tracking-tight">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* ---------- Search & Status Filter ---------- */}
        <div
          className={`flex flex-col gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center lg:justify-between ${
            isDark
              ? "border-white/10 bg-white/5"
              : "border-orange-100 bg-white shadow-sm"
          }`}
        >
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const isActive = activeStatus === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveStatus(tab.key)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white shadow-md"
                      : isDark
                        ? "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                        : "bg-orange-50 text-slate-600 hover:bg-orange-100 hover:text-orange-700"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Input with Clear Button */}
          <div className="relative w-full lg:w-80">
            <Search
              size={16}
              className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isDark ? "text-white/40" : "text-slate-400"
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, city, category, type..."
              className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm outline-none transition-all focus:border-amber-400 focus:shadow-[0_0_0_3px_rgba(251,191,36,0.2)] ${
                isDark
                  ? "border-white/15 bg-white/10 text-white placeholder:text-white/40"
                  : "border-orange-200 bg-orange-50/40 text-slate-900 placeholder:text-slate-400 focus:bg-white"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                title="Clear search"
                className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 transition-colors ${
                  isDark
                    ? "text-white/50 hover:bg-white/10 hover:text-white"
                    : "text-slate-400 hover:bg-orange-100 hover:text-orange-600"
                }`}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* ---------- Error Banner ---------- */}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-500">
            {error}
          </div>
        )}

        {/* ---------- Food Grid ---------- */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-80 animate-pulse rounded-3xl border ${
                  isDark
                    ? "border-white/10 bg-white/5"
                    : "border-orange-100 bg-white"
                }`}
              />
            ))}
          </div>
        ) : filteredFoods.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-16 text-center ${
              isDark
                ? "border-white/15 bg-white/5"
                : "border-orange-200 bg-white"
            }`}
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-rose-500/20 text-orange-500">
              <UtensilsCrossed size={30} />
            </div>
            <h3 className="text-lg font-bold">No food listings found</h3>
            <p
              className={`mt-1 max-w-sm text-sm ${
                isDark ? "text-white/60" : "text-slate-500"
              }`}
            >
              {myFoods.length === 0
                ? "Start by adding your first surplus food listing so nearby NGOs can claim it."
                : "Try changing your search keyword or status filter."}
            </p>
            {myFoods.length === 0 && (
              <button
                type="button"
                onClick={() => dispatch(openCreateFoodPopup())}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
              >
                <Plus size={16} />
                Add Your First Food
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onEdit={() => dispatch(openEditFoodPopup(food))}
                onDelete={() => dispatch(openDeleteFoodPopup(food))}
              />
            ))}
          </div>
        )}
      </div>

      {/* ---------- Popups ---------- */}
      {createFoodPopup && <CreateFood />}
      {editFoodPopup && <EditFood />}
      {deleteFoodPopup && <Delete />}
    </div>
  );
};
