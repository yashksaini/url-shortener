import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  loading: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    login(state, action: PayloadAction<{ accessToken: string; user: User }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.loading = false;
    },

    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.loading = false;
    },

    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },

    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
  },
});

export const { login, logout, setUser, setAccessToken, setLoading } =
  authSlice.actions;

export default authSlice.reducer;
