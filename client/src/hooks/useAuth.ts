import { useEffect } from "react";
import { useAppDispatch } from "./reduxHooks";
import { logout, setUser } from "../store/slices/authSlice";
import { authApi } from "../api/auth.api";

export const useAuth = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem("token");

        // No token → user not logged in
        if (!token) {
          dispatch(logout());
          return;
        }

        // Verify token and get current user session
        const { data } = await authApi.me();

        dispatch(setUser(data.user));
      } catch (error: unknown) {
        console.error("Auth restore failed:", error);

        localStorage.removeItem("token");
        dispatch(logout());
      }
    };

    initAuth();
  }, [dispatch]);

  return null;
};
