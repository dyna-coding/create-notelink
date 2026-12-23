/**
 * Authentication Handlers Module
 * Contains all authentication-related request handlers
 */

import type { Context } from "elysia";
import type { LoginRequest, UserResponse } from "@/types/user.types";
import { users, passwordHashes } from "@/data/users.data";

const TOKEN_LIFETIME_SECONDS = 60 * 60; // 1 hour

// Checked when the user doesn't exist, so that both cases take equally long
const unknownUserHash = await Bun.password.hash(crypto.randomUUID());

/**
 * Get the user the request's token belongs to.
 * Looked up on every request, so deleted users and role changes apply at once.
 */
export const findRequestUser = (context: unknown): UserResponse | undefined => {
  const payload = (context as { user?: { id?: unknown } }).user;
  return users.find((user) => user.id === payload?.id);
};

/**
 * Handle user login
 */
export const login = async (context: Context) => {
  const { body } = context;
  const { email, password } = body as LoginRequest;

  // Validate input
  if (!email || !password) {
    context.set.status = 400;
    return {
      success: false,
      message: "Email and password are required",
    };
  }

  // Check the password
  const user = users.find((u) => u.email === email);
  const passwordHash = user && passwordHashes.get(user.id);
  const passwordMatches = await Bun.password.verify(
    password,
    passwordHash ?? unknownUserHash,
  );
  if (!user || !passwordHash || !passwordMatches) {
    context.set.status = 401;
    return {
      success: false,
      message: "Invalid email or password",
    };
  }

  // Generate JWT token
  const token = await (context as any).jwt.sign({
    id: user.id,
    exp: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS,
  });

  return {
    success: true,
    token,
    user,
  };
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = (context: Context) => {
  const user = findRequestUser(context);
  if (!user) {
    context.set.status = 401;
    return {
      success: false,
      message: "User not authenticated",
    };
  }
  return {
    success: true,
    data: user,
  };
};
