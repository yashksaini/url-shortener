import rateLimit from "express-rate-limit";

type CreateRateLimiterOptions = {
  windowMs: number;
  max: number;
  message: string;
};

const createRateLimiter = ({
  windowMs,
  max,
  message,
}: CreateRateLimiterOptions) =>
  rateLimit({
    windowMs,
    max,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

export const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many login attempts. Please try again after 15 minutes.",
});

export const registerRateLimit = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Too many registrations. Please try again after an hour.",
});

export const urlCreationRateLimit = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: "URL creation limit exceeded. Please try again after an hour.",
});

export const generalApiRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests. Please try again later.",
});
