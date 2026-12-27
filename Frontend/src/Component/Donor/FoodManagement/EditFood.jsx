import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Pencil,
  Upload,
  Link2,
  MapPin,
  Phone,
  Clock,
  Users,
  FileText,
  Save,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { updateFoodThunk } from "../../../Store/Donor/FoodManage/FoodManageApi";
import { closeEditFoodPopup } from "../../../Store/Donor/FoodManage/FoodSlice";
import { useTheme } from "../../../Context/ThemeContext";

// Exact match with FoodModel.js enums
const CATEGORIES = ["veg", "non-veg", "vegan"];
const FOOD_TYPES = ["cooked", "raw", "packaged", "bakery", "beverages"];
const UNITS = ["servings", "plates", "kg", "packets", "boxes"];

// Convert ISO date string to input[type="datetime-local"] format
const toDateTimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const EditFood = () => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { selectedFood, actionLoading } = useSelector(
    (state) => state.foodReducer,
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "veg",
    foodType: "cooked",
    quantity: "",
    unit: "servings",
    preparedAt: "",
    expiresAt: "",
    pickupAddress: "",
    city: "",
    contactPhone: "",
    notesForNgo: "",
    imageUrl: "",
  });

  const [imageMode, setImageMode] = useState("file"); // "file" | "url"
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});

  // Pre-fill form with selectedFood data
  useEffect(() => {
    if (!selectedFood) return;
    setForm({
      title: selectedFood.title || "",
      description: selectedFood.description || "",
      category: selectedFood.category || "veg",
      foodType: selectedFood.foodType || "cooked",
      quantity: selectedFood.quantity ?? "",
      unit: selectedFood.unit || "servings",
      preparedAt: toDateTimeLocal(selectedFood.preparedAt),
      expiresAt: toDateTimeLocal(selectedFood.expiresAt),
      pickupAddress: selectedFood.pickupAddress || "",
      city: selectedFood.city || "",
      contactPhone: selectedFood.contactPhone || "",
      notesForNgo: selectedFood.notesForNgo || "",
      imageUrl: selectedFood.image?.url || "",
    });
    setPreview(selectedFood.image?.url || "");
    setImageFile(null);
  }, [selectedFood]);

  const handleClose = () => {
    if (!actionLoading) {
      dispatch(closeEditFoodPopup());
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Only image files are allowed" }));
      return toast.error("Please select a valid image file");
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Image must be under 5MB" }));
      return toast.error("Image size must be less than 5MB");
    }

    setErrors((prev) => ({ ...prev, image: "" }));
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim()) newErrors.title = "Food title is required";
    if (!form.category) newErrors.category = "Category is required";
    if (!form.quantity || Number(form.quantity) <= 0) {
      newErrors.quantity = "Enter a valid quantity";
    }
    if (!form.expiresAt) {
      newErrors.expiresAt = "Expiry date & time is required";
    } else if (new Date(form.expiresAt).getTime() <= Date.now()) {
      newErrors.expiresAt = "Expiry must be in the future";
    }
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.pickupAddress.trim()) {
      newErrors.pickupAddress = "Pickup address is required";
    }
    if (!form.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else if (!/^[6-9]\d{9}$/.test(form.contactPhone.trim())) {
      newErrors.contactPhone = "Enter a valid 10-digit phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFood?._id) return;
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "imageUrl") {
          // Sirf tabhi bhejo jab URL mode ho aur URL change hua ho
          if (
            imageMode === "url" &&
            value.trim() &&
            value.trim() !== selectedFood.image?.url
          ) {
            formData.append("imageUrl", value.trim());
          }
        } else if (value !== "") {
          formData.append(key, String(value).trim());
        }
      });

      // Backend upload.single("image") expects key name "image"
      if (imageMode === "file" && imageFile) {
        formData.append("image", imageFile);
      }

      const res = await dispatch(
        updateFoodThunk({ id: selectedFood._id, formData }),
      ).unwrap();
      toast.success(res.message || "Food listing updated!");
    } catch (err) {
      toast.error(err || "Failed to update food listing");
    }
  };

  const inputClass = (field) =>
    `w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition-all duration-200 ${
      errors[field]
        ? "border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.18)]"
        : "focus:border-amber-400 focus:shadow-[0_0_0_3px_rgba(251,191,36,0.2)]"
    } ${
      isDark
        ? "border-white/15 bg-white/10 text-white placeholder:text-white/35 focus:bg-white/15"
        : "border-orange-200 bg-orange-50/40 text-slate-900 placeholder:text-slate-400 focus:bg-white"
    }`;

  const labelClass = `mb-1.5 block text-xs font-bold ${
    isDark ? "text-white/80" : "text-slate-700"
  }`;

  if (!selectedFood) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border shadow-2xl transition-colors ${
          isDark
            ? "border-white/15 bg-[#1e1038] text-white"
            : "border-orange-200 bg-white text-slate-900"
        }`}
      >
        {/* Top Gradient Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />

        {/* ---------- Header ---------- */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            isDark ? "border-white/10" : "border-orange-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-md">
              <Pencil size={18} />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">
                Edit Food Listing
              </h2>
              <p
                className={`text-xs ${
                  isDark ? "text-white/55" : "text-slate-500"
                }`}
              >
                Update details for your available food listing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all hover:scale-105 active:scale-95 ${
              isDark
                ? "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                : "bg-orange-50 text-slate-500 hover:bg-orange-100 hover:text-orange-700"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* ---------- Form Body (Scrollable) ---------- */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {/* Title */}
          <div>
            <label className={labelClass}>Food Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Fresh Veg Pulao & Raita"
              className={inputClass("title")}
            />
            {errors.title && (
              <p className="mt-1 text-[11px] font-medium text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          {/* Image Upload / URL Toggle */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold">
                Food Image (Optional to change)
              </label>
              <div
                className={`inline-flex rounded-xl border p-0.5 text-[11px] font-bold ${
                  isDark
                    ? "border-white/15 bg-white/5"
                    : "border-orange-200 bg-orange-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setImageMode("file");
                    setErrors((prev) => ({ ...prev, image: "" }));
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                    imageMode === "file"
                      ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white"
                      : isDark
                        ? "text-white/60"
                        : "text-slate-600"
                  }`}
                >
                  <Upload size={12} />
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImageMode("url");
                    setErrors((prev) => ({ ...prev, image: "" }));
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                    imageMode === "url"
                      ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white"
                      : isDark
                        ? "text-white/60"
                        : "text-slate-600"
                  }`}
                >
                  <Link2 size={12} />
                  Image URL
                </button>
              </div>
            </div>

            {imageMode === "file" ? (
              <label
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-3.5 transition-all hover:border-amber-400 ${
                  errors.image
                    ? "border-rose-500"
                    : isDark
                      ? "border-white/20 bg-white/5"
                      : "border-orange-200 bg-orange-50/40"
                }`}
              >
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="h-16 w-20 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-20 items-center justify-center rounded-xl bg-orange-500/15 text-orange-500">
                    <ImageIcon size={24} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">
                    {imageFile
                      ? imageFile.name
                      : "Click to replace current photo"}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      isDark ? "text-white/45" : "text-slate-500"
                    }`}
                  >
                    Leave empty to keep existing image (Max 5MB)
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="space-y-2">
                <input
                  type="url"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/food-image.jpg"
                  className={inputClass("image")}
                />
                {form.imageUrl.trim() && (
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    onError={(e) => (e.currentTarget.style.display = "none")}
                    className="h-28 w-full rounded-2xl object-cover"
                  />
                )}
              </div>
            )}
            {errors.image && (
              <p className="mt-1 text-[11px] font-medium text-rose-400">
                {errors.image}
              </p>
            )}
          </div>

          {/* Category & Food Type */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Category *</label>
              <div
                className={`grid grid-cols-3 gap-1.5 rounded-2xl border p-1 ${
                  isDark
                    ? "border-white/15 bg-white/5"
                    : "border-orange-200 bg-orange-50/60"
                }`}
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, category: cat }))
                    }
                    className={`cursor-pointer rounded-xl py-1.5 text-[11px] font-bold uppercase transition-all ${
                      form.category === cat
                        ? "bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white shadow-sm"
                        : isDark
                          ? "text-white/60 hover:text-white"
                          : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Food Type</label>
              <select
                name="foodType"
                value={form.foodType}
                onChange={handleChange}
                className={inputClass("foodType")}
              >
                {FOOD_TYPES.map((type) => (
                  <option
                    key={type}
                    value={type}
                    className={isDark ? "bg-[#1e1038] text-white" : ""}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantity & Unit */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <Users size={13} className="text-orange-500" />
                  Quantity *
                </span>
              </label>
              <input
                type="number"
                min="1"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 25"
                className={inputClass("quantity")}
              />
              {errors.quantity && (
                <p className="mt-1 text-[11px] font-medium text-rose-400">
                  {errors.quantity}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Unit</label>
              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
                className={inputClass("unit")}
              >
                {UNITS.map((u) => (
                  <option
                    key={u}
                    value={u}
                    className={isDark ? "bg-[#1e1038] text-white" : ""}
                  >
                    {u.charAt(0).toUpperCase() + u.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Prepared At & Expires At */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} className="text-amber-500" />
                  Prepared At (Optional)
                </span>
              </label>
              <input
                type="datetime-local"
                name="preparedAt"
                value={form.preparedAt}
                onChange={handleChange}
                className={inputClass("preparedAt")}
              />
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} className="text-rose-500" />
                  Expires At *
                </span>
              </label>
              <input
                type="datetime-local"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
                className={inputClass("expiresAt")}
              />
              {errors.expiresAt && (
                <p className="mt-1 text-[11px] font-medium text-rose-400">
                  {errors.expiresAt}
                </p>
              )}
            </div>
          </div>

          {/* City & Contact Phone */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} className="text-rose-500" />
                  City *
                </span>
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Mumbai"
                className={inputClass("city")}
              />
              {errors.city && (
                <p className="mt-1 text-[11px] font-medium text-rose-400">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <Phone size={13} className="text-emerald-500" />
                  Contact Phone *
                </span>
              </label>
              <input
                type="tel"
                name="contactPhone"
                maxLength={10}
                value={form.contactPhone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                className={inputClass("contactPhone")}
              />
              {errors.contactPhone && (
                <p className="mt-1 text-[11px] font-medium text-rose-400">
                  {errors.contactPhone}
                </p>
              )}
            </div>
          </div>

          {/* Pickup Address */}
          <div>
            <label className={labelClass}>Pickup Address *</label>
            <input
              type="text"
              name="pickupAddress"
              value={form.pickupAddress}
              onChange={handleChange}
              placeholder="Full street address / landmark for pickup"
              className={inputClass("pickupAddress")}
            />
            {errors.pickupAddress && (
              <p className="mt-1 text-[11px] font-medium text-rose-400">
                {errors.pickupAddress}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1">
                <FileText size={13} className="text-orange-500" />
                Description (Optional)
              </span>
            </label>
            <textarea
              rows={2}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Mention ingredients, packaging, freshness details..."
              className={`${inputClass("description")} resize-none`}
            />
          </div>

          {/* Notes for NGO */}
          <div>
            <label className={labelClass}>Notes for NGO (Optional)</label>
            <input
              type="text"
              name="notesForNgo"
              value={form.notesForNgo}
              onChange={handleChange}
              placeholder="e.g. Bring containers, call 10 mins before arrival"
              className={inputClass("notesForNgo")}
            />
          </div>

          {/* ---------- Footer Actions ---------- */}
          <div
            className={`flex items-center justify-end gap-3 border-t pt-4 ${
              isDark ? "border-white/10" : "border-orange-100"
            }`}
          >
            <button
              type="button"
              onClick={handleClose}
              disabled={actionLoading}
              className={`cursor-pointer rounded-2xl border px-5 py-2.5 text-sm font-bold transition-all active:scale-95 disabled:opacity-50 ${
                isDark
                  ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                  : "border-orange-200 bg-orange-50 text-slate-700 hover:bg-orange-100"
              }`}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={actionLoading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_28px_-8px_rgba(249,115,22,0.7)] transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
