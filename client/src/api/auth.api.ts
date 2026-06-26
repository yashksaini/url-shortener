import type {
  MeResponse,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
} from "../types/auth";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const authApi = {
  me: (): Promise<ApiResponse<MeResponse>> =>
    handleApi(axiosClient.get("/auth/me")),

  login: (payload: LoginPayload): Promise<ApiResponse<LoginResponse>> =>
    handleApi(axiosClient.post("/auth/login", payload)),

  register: (
    payload: RegisterPayload,
  ): Promise<ApiResponse<RegisterResponse>> =>
    handleApi(axiosClient.post("/auth/register", payload)),

  logout: (): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/auth/logout")),
};
