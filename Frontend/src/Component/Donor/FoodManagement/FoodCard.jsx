import React from "react";
import { useDispatch } from "react-redux";
import {
  MapPin,
  Clock,
  Users,
  Pencil,
  Trash2,
  XCircle,
  PackageCheck,
  UtensilsCrossed,
  Phone,
  Building2,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  cancelFoodThunk,
  markPickedUpThunk,
} from "../../../Store/Donor/FoodManage/FoodManageApi";
import { useTheme } from "../../../Context/ThemeContext";

const STATUS_STYLES = {
  available: {
    label: "Available",
    light: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dark: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
  },
  claimed: {
    label: "Claimed",
    light: "bg-sky-100 text-sky-700 border-sky-200",
    dark: "bg-sky-500/20 text-sky-300 border-sky-400/30",
  },
  picked_up: {
    label: "Picked Up",
    light: "bg-violet-100 text-violet-700 border-violet-200",
    dark: "bg-violet-500/20 text-violet-300 border-violet-400/30",
  },
  expired: {
    label: "Expired",
    light: "bg-rose-100 text-rose-700 border-rose-200",
    dark: "bg-rose-500/20 text-rose-300 border-rose-400/30",
  },
  cancelled: {
    label: "Cancelled",
    light: "bg-slate-200 text-slate-700 border-slate-300",
    dark: "bg-white/10 text-white/60 border-white/15",
  },
};

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const FoodCard = ({ food, onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const statusMeta = STATUS_STYLES[food?.status] || STATUS_STYLES.available;
  const isAvailable = food?.status === "available";
  const isClaimed = food?.status === "claimed";
  const canDelete = !["claimed", "picked_up"].includes(food?.status);

  const handleCancel = async () => {
    try {
      const res = await dispatch(cancelFoodThunk(food._id)).unwrap();
      toast.success(res.message || "Food listing cancelled");
    } catch (err) {
      toast.error(err || "Failed to cancel listing");
    }
  };

  const handleMarkPickedUp = async () => {
    try {
      const res = await dispatch(markPickedUpThunk(food._id)).unwrap();
      toast.success(res.message || "Marked as picked up");
    } catch (err) {
      toast.error(err || "Failed to update status");
    }
  };

  return (
    <div
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1 ${
        isDark
          ? "border-white/10 bg-white/5 hover:border-amber-400/40 hover:shadow-[0_20px_50px_-15px_rgba(249,115,22,0.28)]"
          : "border-orange-100 bg-white shadow-sm hover:border-orange-300 hover:shadow-[0_20px_45px_-18px_rgba(249,115,22,0.3)]"
      }`}
    >
      {/* ---------- Image ---------- */}
      <div className="relative h-48 w-full overflow-hidden bg-orange-100/40">
        {food?.image?.url ? (
          <img
            src={food.image.url}
            alt={food.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400/20 via-orange-400/20 to-rose-400/20 text-orange-500">
            <UtensilsCrossed size={36} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />

        {/* Status Badge */}
        <span
          className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md ${
            isDark ? statusMeta.dark : statusMeta.light
          }`}
        >
          {statusMeta.label}
        </span>

        {/* Food Type (Veg / Non-Veg) */}
        {food?.foodType && (
          <span
            className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md ${
              food.foodType.toLowerCase().includes("non")
                ? "border-rose-400/40 bg-rose-500/90 text-white"
                : "border-emerald-400/40 bg-emerald-500/90 text-white"
            }`}
          >
            {food.foodType}
          </span>
        )}

        {/* Category Tag */}
        {food?.category && (
          <span className="absolute bottom-3 left-3 rounded-xl bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
            {food.category}
          </span>
        )}
      </div>

      {/* ---------- Body ---------- */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-extrabold tracking-tight">
          {food?.title}
        </h3>

        {food?.description && (
          <p
            className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
              isDark ? "text-white/60" : "text-slate-600"
            }`}
          >
            {food.description}
          </p>
        )}

        {/* Meta Info */}
        <div
          className={`mt-4 space-y-2 text-xs ${
            isDark ? "text-white/75" : "text-slate-600"
          }`}
        >
          <div className="flex items-center gap-2">
            <Users size={14} className="shrink-0 text-orange-500" />
            <span className="font-semibold">
              {food?.quantity} {food?.unit || "servings"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={14} className="shrink-0 text-rose-500" />
            <span className="line-clamp-1">
              {food?.city}
              {food?.pickupAddress ? ` • ${food.pickupAddress}` : ""}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={14} className="shrink-0 text-amber-500" />
            <span>Expires: {formatDateTime(food?.expiresAt)}</span>
          </div>

          {food?.contactPhone && (
            <div className="flex items-center gap-2">
              <Phone size={14} className="shrink-0 text-emerald-500" />
              <span>{food.contactPhone}</span>
            </div>
          )}
        </div>

        {/* Claimed By NGO Info */}
        {food?.claimedBy && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-2xl border p-2.5 ${
              isDark
                ? "border-sky-400/20 bg-sky-500/10"
                : "border-sky-200 bg-sky-50"
            }`}
          >
            {food.claimedBy.profileImage?.url ? (
              <img
                src={food.claimedBy.profileImage.url}
                alt={food.claimedBy.name}
                className="h-8 w-8 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 text-white">
                <Building2 size={14} />
              </div>
            )}
            <div className="min-w-0">
              <p
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  isDark ? "text-sky-300" : "text-sky-700"
                }`}
              >
                Claimed By
              </p>
              <p className="truncate text-xs font-semibold">
                {food.claimedBy.name}
              </p>
            </div>
          </div>
        )}

        {/* ---------- Actions ---------- */}
        <div
          className={`mt-auto flex flex-wrap items-center gap-2 border-t pt-4 mt-5 ${
            isDark ? "border-white/10" : "border-orange-100"
          }`}
        >
          {isAvailable && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-95 ${
                  isDark
                    ? "border-amber-400/30 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20"
                    : "border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
                }`}
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-95 ${
                  isDark
                    ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <XCircle size={13} />
                Cancel
              </button>
            </>
          )}

          {isClaimed && (
            <button
              type="button"
              onClick={handleMarkPickedUp}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-3 py-2 text-xs font-bold text-white shadow-md transition-all hover:opacity-95 active:scale-95"
            >
              <PackageCheck size={14} />
              Mark Picked Up
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete listing"
              className={`inline-flex cursor-pointer items-center justify-center rounded-xl border p-2 text-rose-500 transition-all active:scale-95 ${
                isDark
                  ? "border-rose-400/25 bg-rose-500/10 hover:bg-rose-500/20"
                  : "border-rose-200 bg-rose-50 hover:bg-rose-100"
              }`}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
