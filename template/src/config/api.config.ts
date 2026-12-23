import type { CustomMiddleware } from "notelink";
import { 
  setupLoggingMiddleware, 
  setupRateLimitMiddleware, 
  setupRequestIdMiddleware 
} from "@/middleware";

/**
 * API Configuration
 */
export const apiConfig = {
  title: process.env.API_TITLE || "Sample API",
  description: process.env.API_DESCRIPTION || "A sample API with documentation",
  version: process.env.API_VERSION || "1.0.0",
  host: `${process.env.HOST || "localhost"}:${process.env.PORT || "8080"}`,
  basePath: process.env.API_BASE_PATH || "/api",
  // Custom middleware array - add your custom middleware here
  customMiddleware: [
    setupLoggingMiddleware,
    setupRequestIdMiddleware,
    setupRateLimitMiddleware(100, 60000, Number(process.env.TRUSTED_PROXIES) || 0),
  ] as CustomMiddleware[],
};

/** Secrets that shipped in earlier versions of this template and are public knowledge */
const KNOWN_INSECURE_SECRETS = [
  "my-secret-key",
  "your-super-secret-jwt-key-change-this-in-production",
];

const MIN_SECRET_LENGTH = 32;

/**
 * Get JWT secret from environment.
 * Throws if it is missing, too short or publicly known, because anyone who
 * knows the secret can forge login tokens.
 */
export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET?.trim();
  if (
    !secret ||
    secret.length < MIN_SECRET_LENGTH ||
    KNOWN_INSECURE_SECRETS.includes(secret)
  ) {
    throw new Error(
      `JWT_SECRET must be set to a private random value of at least ${MIN_SECRET_LENGTH} characters. ` +
        "Generate one with: openssl rand -base64 32",
    );
  }
  return secret;
};
