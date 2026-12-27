import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../../axiosInstance";

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

const foodThunk = (name, request) =>
  createAsyncThunk(`food/${name}`, async (arg, { rejectWithValue }) => {
    try {
      const { data } = await request(arg);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong",
      );
    }
  });

// ---------- Public ----------
export const searchFoodsThunk = foodThunk("search", (params) =>
  axiosInstance.get("/search", { params }),
);

export const getHomeFoodsThunk = foodThunk("home", () =>
  axiosInstance.get("/home"),
);

export const getFoodByIdThunk = foodThunk("getById", (id) =>
  axiosInstance.get(`/${id}`),
);

// ---------- Donor: Manage My Food ----------
export const getMyFoodsThunk = foodThunk("myFoods", (status) =>
  axiosInstance.get("/my-foods", { params: { status } }),
);

export const createFoodThunk = foodThunk("create", (formData) =>
  axiosInstance.post("/create", formData, multipart),
);

export const updateFoodThunk = foodThunk("update", ({ id, formData }) =>
  axiosInstance.put(`/update/${id}`, formData, multipart),
);

export const deleteFoodThunk = foodThunk("delete", async (id) => {
  const { data } = await axiosInstance.delete(`/delete/${id}`);
  return { data: { ...data, id } };
});

export const cancelFoodThunk = foodThunk("cancel", (id) =>
  axiosInstance.patch(`/cancel/${id}`),
);

export const markPickedUpThunk = foodThunk("pickedUp", (id) =>
  axiosInstance.patch(`/picked-up/${id}`),
);
