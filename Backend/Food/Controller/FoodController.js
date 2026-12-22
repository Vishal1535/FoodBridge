import { Food } from "../Model/FoodModel.js";
import cloudinary from "../../config/cloudinary.js";

// Helper: Upload file to Cloudinary OR use direct URL
const resolveImageData = async (req) => {
  if (req.file) {
    const uploaded = await cloudinary.uploader.upload(req.file.path, {
      folder: "foodbridge/foods",
    });
    return {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    };
  }

  if (req.body.imageUrl?.trim()) {
    return {
      url: req.body.imageUrl.trim(),
      publicId: null,
    };
  }

  return null;
};

// 1. Naya food add karne ke liye (Donor)
export const createFood = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      foodType,
      quantity,
      unit,
      preparedAt,
      expiresAt,
      pickupAddress,
      city,
      contactPhone,
      notesForNgo,
    } = req.body;

    if (
      !title ||
      !category ||
      !quantity ||
      !expiresAt ||
      !pickupAddress ||
      !city ||
      !contactPhone
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (new Date(expiresAt).getTime() <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Expiry date/time must be in the future",
      });
    }

    const imageData = await resolveImageData(req);
    if (!imageData) {
      return res.status(400).json({
        success: false,
        message: "Please provide a food image file or image URL",
      });
    }

    const food = await Food.create({
      title,
      description,
      category,
      foodType,
      quantity: Number(quantity),
      unit,
      image: imageData,
      preparedAt: preparedAt || Date.now(),
      expiresAt,
      pickupAddress,
      city,
      contactPhone,
      notesForNgo,
      donor: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Food listing created successfully",
      food,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create food listing",
    });
  }
};

// 2. City, category, search etc. ke hisaab se foods search karne ke liye
export const searchFoods = async (req, res) => {
  try {
    const { city, category, foodType, status, search } = req.query;

    const filter = {};
    if (city) filter.city = new RegExp(city.trim(), "i");
    if (category) filter.category = category;
    if (foodType) filter.foodType = foodType;
    if (status) filter.status = status;
    if (search) filter.title = new RegExp(search.trim(), "i");

    const foods = await Food.find(filter)
      .populate("donor", "name email profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch food listings",
    });
  }
};

// 3. Ek single food ki detail lane ke liye
export const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate(
      "donor",
      "name email profileImage",
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food listing not found",
      });
    }

    return res.status(200).json({
      success: true,
      food,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch food details",
    });
  }
};

// 4. Logged-in Donor ke apne add kiye hue foods lane ke liye
export const getMyAddedFoods = async (req, res) => {
  try {
    const foods = await Food.find({ donor: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch your added foods",
    });
  }
};

// 5. Apna food edit/update karne ke liye (Donor - sirf available status mein)
export const updateFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food listing not found",
      });
    }

    if (
      food.donor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this listing",
      });
    }

    if (food.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "Only available listings can be updated",
      });
    }

    const newImage = await resolveImageData(req);
    if (newImage) {
      if (food.image?.publicId) {
        await cloudinary.uploader.destroy(food.image.publicId);
      }
      food.image = newImage;
    }

    const allowedFields = [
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

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        food[field] =
          field === "quantity" ? Number(req.body[field]) : req.body[field];
      }
    });

    await food.save();

    return res.status(200).json({
      success: true,
      message: "Food listing updated successfully",
      food,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update food listing",
    });
  }
};

// 6. Apna food delete karne ke liye (Donor ya Admin)
export const deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food listing not found",
      });
    }

    if (
      food.donor.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this listing",
      });
    }

    if (food.image?.publicId) {
      await cloudinary.uploader.destroy(food.image.publicId);
    }

    await food.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Food listing deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete food listing",
    });
  }
};

// 7. Home page par saare foods dikhane ke liye (Public)
export const getHomePageFoods = async (req, res) => {
  try {
    const foods = await Food.find({})
      .populate("donor", "name email profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch home page foods",
    });
  }
};
