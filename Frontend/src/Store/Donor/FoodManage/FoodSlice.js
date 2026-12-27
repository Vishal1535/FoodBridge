import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  searchFoodsThunk,
  getHomeFoodsThunk,
  getFoodByIdThunk,
  getMyFoodsThunk,
  createFoodThunk,
  updateFoodThunk,
  deleteFoodThunk,
  cancelFoodThunk,
  markPickedUpThunk,
} from "./FoodManageApi";

const emptyStats = {
  total: 0,
  available: 0,
  claimed: 0,
  picked_up: 0,
  expired: 0,
  cancelled: 0,
};

const initialState = {
  myFoods: [],
  stats: emptyStats,
  searchResults: [],
  homeFoods: [],
  selectedFood: null,
  // ---------- Popup States ----------
  createFoodPopup: false,
  editFoodPopup: false,
  deleteFoodPopup: false,
  // ---------- Loading & Error ----------
  loading: false,
  actionLoading: false,
  error: null,
};

const fetchThunks = [
  searchFoodsThunk,
  getHomeFoodsThunk,
  getFoodByIdThunk,
  getMyFoodsThunk,
];

const actionThunks = [
  createFoodThunk,
  updateFoodThunk,
  deleteFoodThunk,
  cancelFoodThunk,
  markPickedUpThunk,
];

const statusOf = (thunks, key) => thunks.map((thunk) => thunk[key]);

// Edit, cancel, picked up ke baad list mein food update karo
const replaceFood = (state, food) => {
  const index = state.myFoods.findIndex((item) => item._id === food._id);
  if (index === -1) return;

  const old = state.myFoods[index];
  if (old.status !== food.status) {
    state.stats[old.status] -= 1;
    state.stats[food.status] += 1;
  }

  // claimedBy ki populated detail bachaye rakho
  state.myFoods[index] = {
    ...food,
    claimedBy: food.claimedBy ? old.claimedBy : null,
  };
};

const foodSlice = createSlice({
  name: "food",
  initialState,
  reducers: {
    clearFoodError: (state) => {
      state.error = null;
    },
    clearSelectedFood: (state) => {
      state.selectedFood = null;
    },
    // ---------- Create Food Popup ----------
    openCreateFoodPopup: (state) => {
      state.createFoodPopup = true;
      state.error = null;
    },
    closeCreateFoodPopup: (state) => {
      state.createFoodPopup = false;
    },
    // ---------- Edit Food Popup ----------
    openEditFoodPopup: (state, { payload }) => {
      state.selectedFood = payload; // Jis food ko edit karna hai uska object pass karo
      state.editFoodPopup = true;
      state.error = null;
    },
    closeEditFoodPopup: (state) => {
      state.editFoodPopup = false;
      state.selectedFood = null;
    },
    // ---------- Delete Food Popup ----------
    openDeleteFoodPopup: (state, { payload }) => {
      state.selectedFood = payload; // Jis food ko delete karna hai uska object ya id pass karo
      state.deleteFoodPopup = true;
      state.error = null;
    },
    closeDeleteFoodPopup: (state) => {
      state.deleteFoodPopup = false;
      state.selectedFood = null;
    },
    // ---------- Sabhi Popups ek saath band karna ----------
    closeAllFoodPopups: (state) => {
      state.createFoodPopup = false;
      state.editFoodPopup = false;
      state.deleteFoodPopup = false;
      state.selectedFood = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchFoodsThunk.fulfilled, (state, { payload }) => {
        state.searchResults = payload.foods;
      })
      .addCase(getHomeFoodsThunk.fulfilled, (state, { payload }) => {
        state.homeFoods = payload.foods;
      })
      .addCase(getFoodByIdThunk.fulfilled, (state, { payload }) => {
        state.selectedFood = payload.food;
      })
      .addCase(getMyFoodsThunk.fulfilled, (state, { payload }) => {
        state.myFoods = payload.foods;
        state.stats = payload.stats;
      })
      .addCase(createFoodThunk.fulfilled, (state, { payload }) => {
        state.myFoods.unshift(payload.food);
        state.stats.total += 1;
        state.stats.available += 1;
        state.createFoodPopup = false; // Success hone par popup auto-close
      })
      .addCase(deleteFoodThunk.fulfilled, (state, { payload }) => {
        const food = state.myFoods.find((item) => item._id === payload.id);
        if (food) {
          state.stats.total -= 1;
          state.stats[food.status] -= 1;
          state.myFoods = state.myFoods.filter(
            (item) => item._id !== payload.id,
          );
        }
        state.deleteFoodPopup = false; // Success hone par popup auto-close
        state.selectedFood = null;
      })
      .addMatcher(
        isAnyOf(
          updateFoodThunk.fulfilled,
          cancelFoodThunk.fulfilled,
          markPickedUpThunk.fulfilled,
        ),
        (state, { payload }) => {
          replaceFood(state, payload.food);
          if (state.editFoodPopup) {
            state.editFoodPopup = false; // Edit success par popup auto-close
            state.selectedFood = null;
          }
        },
      )
      // ---------- Loading aur error ----------
      .addMatcher(isAnyOf(...statusOf(fetchThunks, "pending")), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(...statusOf(actionThunks, "pending")), (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(...statusOf(fetchThunks, "fulfilled")), (state) => {
        state.loading = false;
      })
      .addMatcher(isAnyOf(...statusOf(actionThunks, "fulfilled")), (state) => {
        state.actionLoading = false;
      })
      .addMatcher(
        isAnyOf(...statusOf(fetchThunks, "rejected")),
        (state, { payload }) => {
          state.loading = false;
          state.error = payload;
        },
      )
      .addMatcher(
        isAnyOf(...statusOf(actionThunks, "rejected")),
        (state, { payload }) => {
          state.actionLoading = false;
          state.error = payload;
        },
      );
  },
});

export const {
  clearFoodError,
  clearSelectedFood,
  openCreateFoodPopup,
  closeCreateFoodPopup,
  openEditFoodPopup,
  closeEditFoodPopup,
  openDeleteFoodPopup,
  closeDeleteFoodPopup,
  closeAllFoodPopups,
} = foodSlice.actions;

const foodReducer = foodSlice.reducer;
export default foodReducer;
