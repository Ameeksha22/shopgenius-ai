
// Day15 Step6 - API Validation and Rate Limiting
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// Allowed product categories
const allowedCategories = [
  "Electronics",
  "Fashion",
  "Footwear",
  "Home & Living",
];

// Validate product data
export function validateProduct(body: any): string | null {

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Invalid product data";
  }

  const requiredFields = [
    "name",
    "price",
    "category",
    "image",
    "description",
    "rating",
  ];

  for (const field of requiredFields) {
    if (
      body[field] === undefined ||
      body[field] === null ||
      body[field] === ""
    ) {
      return `${field} is required`;
    }
  }

  // Validate text fields
  if (
    typeof body.name !== "string" ||
    typeof body.category !== "string" ||
    typeof body.image !== "string" ||
    typeof body.description !== "string" ||
    !body.name.trim() ||
    !body.category.trim() ||
    !body.image.trim() ||
    !body.description.trim()
  ) {
    return "Invalid product details";
  }

  // Validate price
  if (
    typeof body.price !== "number" ||
    !Number.isFinite(body.price) ||
    body.price <= 0
  ) {
    return "Price must be greater than 0";
  }

  // Validate rating
  if (
    typeof body.rating !== "number" ||
    !Number.isFinite(body.rating) ||
    body.rating < 0 ||
    body.rating > 5
  ) {
    return "Rating must be between 0 and 5";
  }

  // Validate category
  if (!allowedCategories.includes(body.category)) {
    return "Invalid product category";
  }

  return null;
}

// Store request count and expiry time
const requests = new Map<
  string,
  { count: number; expiresAt: number }
>();

// Check API rate limit
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {

  const now = Date.now();

  // Remove expired records
  for (const [storedKey, value] of requests) {
    if (now >= value.expiresAt) {
      requests.delete(storedKey);
    }
  }

  const record = requests.get(key);

  // First request
  if (!record) {
    requests.set(key, {
      count: 1,
      expiresAt: now + windowMs,
    });

    return true;
  }

  // Limit exceeded
  if (record.count >= limit) {
    return false;
  }

  // Increase request count
  record.count++;

  return true;
}


// NEW - Day15 Step7: Production Redis Rate Limiting

// Connect Next.js with Upstash Redis using .env credentials
const redis = Redis.fromEnv();

// Chatbot - 20 requests per minute per IP
export const chatLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  prefix: "shopgenius:chat",
  timeout: 0,
});

// Login - 5 attempts per minute per account
export const loginLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "shopgenius:login",
  timeout: 0,
});
