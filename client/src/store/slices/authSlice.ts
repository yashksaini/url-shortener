import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/auth";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem("token"),
  loading: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    login(state, action: PayloadAction<{ token: string; user: User }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.loading = false;

      localStorage.setItem("token", action.payload.token);
    },

    logout(state) {
      state.user = null;
      state.token = null;
      state.loading = false;

      localStorage.removeItem("token");
    },

    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.loading = false;
    },
  },
});

export const { login, logout, setUser } = authSlice.actions;

export default authSlice.reducer;
