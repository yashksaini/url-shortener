// validations/url.validation.ts

import { z } from "zod";

export const createUrlSchema = z.object({
  originalUrl: z.url("Invalid URL format").trim(),
});

export type CreateUrlInput = z.infer<typeof createUrlSchema>;
