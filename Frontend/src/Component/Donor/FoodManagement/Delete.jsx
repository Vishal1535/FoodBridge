import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Trash2,
  AlertTriangle,
  UtensilsCrossed,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import { deleteFoodThunk } from "../../../Store/Donor/FoodManage/FoodManageApi";
import { closeDeleteFoodPopup } from "../../../Store/Donor/FoodManage/FoodSlice";
import { useTheme } from "../../../Context/ThemeContext";

export const Delete = () => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { selectedFood, actionLoading } = useSelector(
    (state) => state.foodReducer,
  );

  const handleClose = () => {
    if (!actionLoading) {
      dispatch(closeDeleteFoodPopup());
    }
  };

  const handleDelete = async () => {
    if (!selectedFood?._id) return;

    try {
      const res = await dispatch(deleteFoodThunk(selectedFood._id)).unwrap();
      toast.success(res.message || "Food listing deleted successfully");
      // Success hone par slice se popup auto-close ho jayega
    } catch (err) {
      toast.error(err || "Failed to delete food listing");
    }
  };

  if (!selectedFood) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md overflow-hidden rounded-[28px] border shadow-2xl transition-colors ${
          isDark
            ? "border-white/15 bg-[#1e1038] text-white"
            : "border-rose-200 bg-white text-slate-900"
        }`}
      >
        {/* Top Rose Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-500 to-orange-500" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={actionLoading}
          aria-label="Close popup"
          className={`absolute right-4 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 ${
            isDark
              ? "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
              : "bg-rose-50 text-slate-500 hover:bg-rose-100 hover:text-rose-700"
          }`}
        >
          <X size={18} />
        </button>

        {/* Body */}
        <div className="px-6 pb-6 pt-7 text-center">
          {/* Warning Icon */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-red-500/20 text-rose-500 ring-1 ring-rose-500/30">
            <AlertTriangle size={28} />
          </div>

          <h2 className="text-xl font-black tracking-tight">
            Delete Food Listing?
          </h2>
          <p
            className={`mt-1.5 text-sm leading-relaxed ${
              isDark ? "text-white/60" : "text-slate-600"
            }`}
          >
            Are you sure you want to permanently delete this listing? This
            action cannot be undone.
          </p>

          {/* Selected Food Preview Card */}
          <div
            className={`mt-5 flex items-center gap-3 rounded-2xl border p-3 text-left ${
              isDark
                ? "border-white/10 bg-white/5"
                : "border-rose-100 bg-rose-50/50"
            }`}
          >
            {selectedFood?.image?.url ? (
              <img
                src={selectedFood.image.url}
                alt={selectedFood.title}
                className="h-14 w-16 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
                <UtensilsCrossed size={20} />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{selectedFood.title}</p>
              <div
                className={`mt-1 flex items-center gap-2 text-xs ${
                  isDark ? "text-white/55" : "text-slate-500"
                }`}
              >
                <span className="font-semibold capitalize">
                  {selectedFood.category}
                </span>
                <span>•</span>
                <span>
                  {selectedFood.quantity} {selectedFood.unit || "servings"}
                </span>
              </div>
              {selectedFood.city && (
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11px] ${
                    isDark ? "text-white/45" : "text-slate-500"
                  }`}
                >
                  <MapPin size={11} className="text-rose-500" />
                  {selectedFood.city}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={actionLoading}
              className={`flex-1 cursor-pointer rounded-2xl border px-4 py-2.5 text-sm font-bold transition-all active:scale-95 disabled:opacity-50 ${
                isDark
                  ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              Keep It
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={actionLoading}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_25px_-8px_rgba(244,63,94,0.7)] transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <Trash2 size={15} />
                  Yes, Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
