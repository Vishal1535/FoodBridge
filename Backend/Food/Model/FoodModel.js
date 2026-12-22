import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Food title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    category: {
      type: String,
      enum: ["veg", "non-veg", "vegan"],
      required: [true, "Food category is required"],
    },

    foodType: {
      type: String,
      enum: ["cooked", "raw", "packaged", "bakery", "beverages"],
      default: "cooked",
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },

    unit: {
      type: String,
      enum: ["servings", "plates", "kg", "packets", "boxes"],
      default: "servings",
    },

    // Image: ya toh Cloudinary file upload se aayegi, ya direct URL/link se
    image: {
      url: {
        type: String,
        required: [true, "Food image is required"],
        trim: true,
      },
      publicId: {
        type: String,
        default: null, // URL/link ke case mein null rahega
      },
    },

    // Freshness & Pickup window
    preparedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: [true, "Expiry date/time is required"],
    },

    pickupAddress: {
      type: String,
      required: [true, "Pickup address is required"],
      trim: true,
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      index: true,
    },

    contactPhone: {
      type: String,
      required: [true, "Contact phone number is required"],
      trim: true,
    },

    // Donor Reference (User model se linked)
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Status Lifecycle
    status: {
      type: String,
      enum: ["available", "claimed", "picked_up", "expired", "cancelled"],
      default: "available",
      index: true,
    },

    // NGO Claim Details
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    claimedAt: {
      type: Date,
      default: null,
    },

    pickedUpAt: {
      type: Date,
      default: null,
    },

    notesForNgo: {
      type: String,
      trim: true,
      maxlength: [300, "Notes cannot exceed 300 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

// Compound index: NGO feed par available + non-expired food fast query karne ke liye
foodSchema.index({ status: 1, city: 1, expiresAt: 1 });

// Check ki food expire ho chuka hai ya nahi (helper method)
foodSchema.methods.isExpired = function () {
  return Date.now() > new Date(this.expiresAt).getTime();
};

export const Food = mongoose.model("Food", foodSchema);
