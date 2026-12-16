import type {
  LoginPayload,
  RegisterPayload,
  UserTokenResponse,
} from "../types/auth";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const authApi = {
  login: (payload: LoginPayload): Promise<ApiResponse<UserTokenResponse>> =>
    handleApi(axiosClient.post("/auth/login", payload)),

  register: (
    payload: RegisterPayload,
  ): Promise<ApiResponse<UserTokenResponse>> =>
    handleApi(axiosClient.post("/auth/register", payload)),

  logout: (): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/auth/logout")),

  refresh: (): Promise<ApiResponse<UserTokenResponse>> =>
    handleApi(axiosClient.post("/auth/refresh")),
};
