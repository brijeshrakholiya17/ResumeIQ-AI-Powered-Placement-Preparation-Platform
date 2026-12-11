import rateLimit from "express-rate-limit";

// Limit login/register to 10 requests per 15 minutes per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { status: "error", message: "Too many authentication attempts. Please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limit AI operations to 20 requests per 15 minutes per IP
export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { status: "error", message: "AI rate limit exceeded. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});
