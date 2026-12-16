import { useEffect } from "react";
import { useAppDispatch } from "./reduxHooks";
import {
  logout,
  setUser,
  setAccessToken,
  setLoading,
} from "../store/slices/authSlice";
import { authApi } from "../api/auth.api";

export const useAuth = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        // Always attempt refresh first.
        // Browser automatically sends the HttpOnly refresh cookie.
        const { data } = await authApi.refresh();

        if (!isMounted) return;

        const { accessToken, user } = data;

        // Restore access token in Redux memory.
        dispatch(setAccessToken(accessToken));

        // Restore user information.
        dispatch(setUser(user));
        dispatch(setLoading(false));
      } catch (error) {
        console.error("Auth restoration failed:", error);

        if (!isMounted) return;

        dispatch(logout());
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  return null;
};
