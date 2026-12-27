import express from "express";
import {
  createFood,
  searchFoods,
  getHomePageFoods,
  getFoodById,
  getMyAddedFoods,
  updateFood,
  deleteFood,
  cancelFood,
  markPickedUp,
} from "../Controller/Donor/FoodController.js";
import { isAuthorized } from "../../Middleware/isAuthorized.js";
import { isDonor } from "../../Middleware/donorMiddleware.js";
import upload from "../../Middleware/upload.js";

const foodRouter = express.Router();

// Public routes
foodRouter.get("/search", searchFoods);
foodRouter.get("/home", getHomePageFoods);

// Sirf Donor ke routes (Manage My Food)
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
foodRouter.patch("/cancel/:id", isAuthorized, isDonor, cancelFood);
foodRouter.patch("/picked-up/:id", isAuthorized, isDonor, markPickedUp);

// Single food detail (ye hamesha neeche rakhna)
foodRouter.get("/:id", getFoodById);

export default foodRouter;
