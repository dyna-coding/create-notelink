import type { Elysia } from "elysia";

/**
 * Simple in-memory rate limiter middleware
 * Limits requests per IP address
 */
export function setupRateLimitMiddleware(
  maxRequests: number = 100,
  windowMs: number = 60000, // 1 minute
  trustedProxies: number = 0 // Reverse proxies in front of the app
): (app: Elysia) => void {
  // Store request counts per IP
  const requestCounts = new Map<string, { count: number; resetTime: number }>();

  return (app: Elysia): void => {
    app.onBeforeHandle(({ request, set, server }) => {
      // Get client IP from headers or connection
      // X-Forwarded-For can be faked by clients, so only the entry added by
      // our own outermost proxy is used
      const forwarded = request.headers.get("x-forwarded-for");
      const hops = forwarded?.split(",").map((entry) => entry.trim()) ?? [];
      const ip =
        (trustedProxies > 0 && hops[hops.length - trustedProxies]) ||
        server?.requestIP(request)?.address ||
        "unknown";

      const now = Date.now();
      const record = requestCounts.get(ip);

      if (!record || now > record.resetTime) {
        // Create new record or reset expired one
        requestCounts.set(ip, {
          count: 1,
          resetTime: now + windowMs,
        });
        return; // Allow request
      } else {
        // Increment count
        record.count++;

        if (record.count > maxRequests) {
          set.status = 429;
          return {
            error: "Too Many Requests",
            message: `Rate limit exceeded. Try again in ${Math.ceil(
              (record.resetTime - now) / 1000
            )} seconds.`,
          };
        }
        return; // Allow request
      }
    });
  };
}
