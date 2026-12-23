import type { UserResponse } from "@/types/user.types";

/**
 * In-memory user storage (for demo purposes)
 */
export const users: UserResponse[] = [
  { id: 1, name: "John Doe", email: "john@example.com", role: "admin" },
  { id: 2, name: "Jane Smith", email: "jane@example.com", role: "user" },
];

/**
 * Password hashes by user ID, kept apart from `users` so that they can never
 * end up in a response
 */
export const passwordHashes = new Map<number, string>();

let lastUserId = users.length;

/**
 * IDs are never reused, otherwise the token of a deleted user would give
 * access to the next user created
 */
export const nextUserId = (): number => ++lastUserId;

// The demo users share the password from SEED_PASSWORD, and can't log in without it
const seedPassword = process.env.SEED_PASSWORD;
if (seedPassword) {
  for (const user of users) {
    passwordHashes.set(user.id, await Bun.password.hash(seedPassword));
  }
} else {
  console.warn("SEED_PASSWORD is not set, so the demo users can't log in");
}
