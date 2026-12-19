
import { createSlice } from "@reduxjs/toolkit";

const savedUser = localStorage.getItem("currentUser");

const initialState = {
  currentUser: savedUser ? JSON.parse(savedUser) : null
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.currentUser = action.payload;

      localStorage.setItem(
        "currentUser",
        JSON.stringify(action.payload)
      );
    },

    logout: (state) => {
      state.currentUser = null;
      localStorage.removeItem("currentUser");
    },

    updateUser: (state, action) => {
      state.currentUser = {
        ...state.currentUser,
        ...action.payload
      };

      localStorage.setItem(
        "currentUser",
        JSON.stringify(state.currentUser)
      );
    }
  }
});

export const { setUser, logout, updateUser } = userSlice.actions;

export default userSlice.reducer;
