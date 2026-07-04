export type CreateUrlPayload = {
  originalUrl: string;
};

export type Url = {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  updatedAt: Date;
  createdAt: Date;
};

export type UrlsResponse = {
  urls: Url[];
};
