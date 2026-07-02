import type { CreateUrlPayload, UrlsResponse } from "../types/url";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const urlApi = {
  create: (payload: CreateUrlPayload): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/url", payload)),

  delete: (id: string): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.delete(`/url/${id}`)),

  getUrls: (): Promise<ApiResponse<UrlsResponse>> =>
    handleApi(axiosClient.get("/url")),
};
