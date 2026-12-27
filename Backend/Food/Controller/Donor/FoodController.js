import { Food } from "../../Model/FoodModel.js";
import cloudinary from "../../../config/cloudinary.js";

// ---------- Helpers ----------
const sendError = (res, error, fallback) => {
  const badInput = ["ValidationError", "CastError"].includes(error.name);
  return res.status(badInput ? 400 : 500).json({
    success: false,
    message: error.message || fallback,
  });
};

const fail = (res, code, message) =>
  res.status(code).json({ success: false, message });

const escapeRegex = (text) =>
  String(text)
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isOwner = (food, user) => food.donor.toString() === user._id.toString();

// Time nikal chuke "available" food ko "expired" karo
const markExpired = () =>
  Food.updateMany(
    { status: "available", expiresAt: { $lte: new Date() } },
    { status: "expired" },
  );

// memoryStorage (req.file.buffer) ke liye upload_stream use karo
const resolveImageData = async (req) => {
  if (req.file) {
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "foodbridge/foods" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );
      stream.end(req.file.buffer);
    });

    return { url: uploaded.secure_url, publicId: uploaded.public_id };
  }

  const url = req.body.imageUrl?.trim();
  return url ? { url, publicId: null } : null;
};

const destroyImage = async (publicId) => {
  if (publicId) await cloudinary.uploader.destroy(publicId).catch(() => {});
};

const EDITABLE_FIELDS = [
  "title",
  "description",
  "category",
  "foodType",
  "quantity",
  "unit",
  "preparedAt",
  "expiresAt",
  "pickupAddress",
  "city",
  "contactPhone",
  "notesForNgo",
];

// 1. Naya food add karna
export const createFood = async (req, res) => {
  let imageData = null;
  try {
    const required = [
      "title",
      "category",
      "quantity",
      "expiresAt",
      "pickupAddress",
      "city",
      "contactPhone",
    ];

    if (required.some((field) => !req.body[field])) {
      return fail(res, 400, "Please fill all required fields");
    }

    if (new Date(req.body.expiresAt).getTime() <= Date.now()) {
      return fail(res, 400, "Expiry date/time must be in the future");
    }

    imageData = await resolveImageData(req);
    if (!imageData) {
      return fail(res, 400, "Please provide a food image file or image URL");
    }

    const data = {};
    EDITABLE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined && req.body[field] !== "") {
        data[field] = req.body[field];
      }
    });

    const food = await Food.create({
      ...data,
      image: imageData,
      donor: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Food listing created successfully",
      food,
    });
  } catch (error) {
    await destroyImage(imageData?.publicId);
    return sendError(res, error, "Failed to create food listing");
  }
};

// 2. Search
export const searchFoods = async (req, res) => {
  try {
    await markExpired();
    const { city, category, foodType, status, search } = req.query;

    const filter = {};
    if (city) filter.city = new RegExp(escapeRegex(city), "i");
    if (category) filter.category = category;
    if (foodType) filter.foodType = foodType;
    if (status) filter.status = status;
    if (search) filter.title = new RegExp(escapeRegex(search), "i");

    const foods = await Food.find(filter)
      .populate("donor", "name email profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: foods.length, foods });
  } catch (error) {
    return sendError(res, error, "Failed to fetch food listings");
  }
};

// 3. Single food detail
export const getFoodById = async (req, res) => {
  try {
    await markExpired();
    const food = await Food.findById(req.params.id).populate(
      "donor",
      "name email profileImage",
    );

    if (!food) return fail(res, 404, "Food listing not found");

    return res.status(200).json({ success: true, food });
  } catch (error) {
    return sendError(res, error, "Failed to fetch food details");
  }
};

// 4. Manage My Food: donor ke apne foods + status count
export const getMyAddedFoods = async (req, res) => {
  try {
    await markExpired();

    const allFoods = await Food.find({ donor: req.user._id })
      .populate("claimedBy", "name email profileImage")
      .sort({ createdAt: -1 });

    const stats = {
      total: allFoods.length,
      available: 0,
      claimed: 0,
      picked_up: 0,
      expired: 0,
      cancelled: 0,
    };
    allFoods.forEach((food) => (stats[food.status] += 1));

    const { status } = req.query;
    const foods = status
      ? allFoods.filter((food) => food.status === status)
      : allFoods;

    return res
      .status(200)
      .json({ success: true, count: foods.length, stats, foods });
  } catch (error) {
    return sendError(res, error, "Failed to fetch your added foods");
  }
};

// 5. Edit (sirf available food)
export const updateFood = async (req, res) => {
  let newImage = null;
  try {
    await markExpired();
    const food = await Food.findById(req.params.id);

    if (!food) return fail(res, 404, "Food listing not found");

    if (!isOwner(food, req.user) && req.user.role !== "admin") {
      return fail(res, 403, "Not authorized to update this listing");
    }

    if (food.status !== "available") {
      return fail(res, 400, "Only available listings can be updated");
    }

    const { expiresAt, imageUrl } = req.body;
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      return fail(res, 400, "Expiry date/time must be in the future");
    }

    // Purana hi URL wapas aaye to image ko mat chhedo
    if (req.file || (imageUrl?.trim() && imageUrl.trim() !== food.image.url)) {
      newImage = await resolveImageData(req);
    }

    const oldPublicId = food.image?.publicId;
    if (newImage) food.image = newImage;

    EDITABLE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) food[field] = req.body[field];
    });

    await food.save();

    // Save ho jaane ke baad hi purani image delete karo
    if (newImage) await destroyImage(oldPublicId);

    return res.status(200).json({
      success: true,
      message: "Food listing updated successfully",
      food,
    });
  } catch (error) {
    await destroyImage(newImage?.publicId);
    return sendError(res, error, "Failed to update food listing");
  }
};

// 6. Delete (donor claimed ya picked_up food delete nahi kar sakta)
export const deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) return fail(res, 404, "Food listing not found");

    const isAdmin = req.user.role === "admin";
    if (!isOwner(food, req.user) && !isAdmin) {
      return fail(res, 403, "Not authorized to delete this listing");
    }

    const query = { _id: food._id };
    if (!isAdmin) query.status = { $nin: ["claimed", "picked_up"] };

    const deleted = await Food.findOneAndDelete(query);
    if (!deleted) {
      return fail(res, 400, "Claimed or picked up food cannot be deleted");
    }

    await destroyImage(deleted.image?.publicId);

    return res
      .status(200)
      .json({ success: true, message: "Food listing deleted successfully" });
  } catch (error) {
    return sendError(res, error, "Failed to delete food listing");
  }
};

// 7. Home page: sirf available food, bina phone number ke
export const getHomePageFoods = async (req, res) => {
  try {
    await markExpired();

    const foods = await Food.find({ status: "available" })
      .select("-contactPhone")
      .populate("donor", "name profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: foods.length, foods });
  } catch (error) {
    return sendError(res, error, "Failed to fetch home page foods");
  }
};

// Status badalne ka common helper (sirf apne food par)
const changeStatus = async (req, res, from, update, message) => {
  try {
    await markExpired();
    const food = await Food.findOneAndUpdate(
      { _id: req.params.id, donor: req.user._id, status: from },
      update,
      { new: true },
    );

    if (!food) return fail(res, 400, `Only your ${from} food can be changed`);

    return res.status(200).json({ success: true, message, food });
  } catch (error) {
    return sendError(res, error, "Failed to change status");
  }
};

// 8. Listing cancel karna
export const cancelFood = (req, res) =>
  changeStatus(
    req,
    res,
    "available",
    { status: "cancelled" },
    "Food listing cancelled",
  );

// 9. NGO khana le gaya
export const markPickedUp = (req, res) =>
  changeStatus(
    req,
    res,
    "claimed",
    { status: "picked_up", pickedUpAt: new Date() },
    "Food marked as picked up",
  );
