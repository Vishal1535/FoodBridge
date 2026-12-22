import express from "express";
import {
  createFood,
  searchFoods,
  getHomePageFoods,
  getFoodById,
  getMyAddedFoods,
  updateFood,
  deleteFood,
} from "../Controller/FoodController.js";
import { isAuthorized } from "../../Middleware/isAuthorized.js";
import { isDonor } from "../../Middleware/donorMiddleware.js";
import upload from "../../Middleware/upload.js";

const foodRouter = express.Router();

// Public routes
foodRouter.get("/search", searchFoods);
foodRouter.get("/home", getHomePageFoods);

// Sirf Donor ke routes
foodRouter.get("/my-foods", isAuthorized, isDonor, getMyAddedFoods);
foodRouter.post(
  "/create",
  isAuthorized,
  isDonor,
  upload.single("image"),
  createFood,
);
foodRouter.put(
  "/update/:id",
  isAuthorized,
  isDonor,
  upload.single("image"),
  updateFood,
);
foodRouter.delete("/delete/:id", isAuthorized, isDonor, deleteFood);

// Single food detail (ye hamesha neeche rakhna)
foodRouter.get("/:id", getFoodById);

export default foodRouter;
