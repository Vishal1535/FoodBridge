import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Auth/AuthSlice";
import foodReducer from "./Donor/FoodManage/FoodSlice";

export const store = configureStore({
  reducer: { authReducer,foodReducer },
});
