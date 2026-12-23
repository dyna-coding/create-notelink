import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserResponse,
} from "@/types/user.types";
import { nextUserId, passwordHashes, users } from "@/data/users.data";
import { findRequestUser } from "@/handlers/auth.handlers";
import type { Context } from "@/types/api.types";

/**
 * User Handlers Module
 * Contains all user-related request handlers
 */

const MIN_PASSWORD_LENGTH = 8;

/**
 * Admins may access every user, other users only themselves.
 * Returns an error response, or undefined if access is allowed.
 */
const denyAccess = (context: Context, userId?: number) => {
  const requestUser = findRequestUser(context);
  if (!requestUser) {
    context.set.status = 401;
    return { error: "Unauthorized" };
  }
  if (requestUser.role !== "admin" && requestUser.id !== userId) {
    context.set.status = 403;
    return { error: "Forbidden" };
  }
  return undefined;
};

const isEmailTaken = (email: string, exceptUserId?: number) =>
  users.some((u) => u.email === email && u.id !== exceptUserId);

/**
 * Get all users with optional limit (admin only)
 */
export const getAllUsers = (context: Context) => {
  const denied = denyAccess(context);
  if (denied) return denied;

  const { query } = context;
  const limit = query.limit
    ? parseInt(query.limit as string)
    : users.length;
  return {
    success: true,
    data: users.slice(0, limit),
    total: users.length,
  };
};

/**
 * Get a single user by ID (admin or the user themselves)
 */
export const getUserById = (context: Context) => {
  const userId = Number(context.params.id);
  const denied = denyAccess(context, userId);
  if (denied) return denied;

  const user = users.find((u) => u.id === userId);
  if (!user) {
    context.set.status = 404;
    return { error: "User not found" };
  }

  return {
    success: true,
    data: user,
  };
};

/**
 * Create a new user (admin only)
 */
export const createUser = async (context: Context) => {
  const denied = denyAccess(context);
  if (denied) return denied;

  const { set } = context;
  const { name, email, password } = context.body as CreateUserRequest;

  // Validate input
  if (!name || !email || !password) {
    set.status = 400;
    return { error: "Missing required fields: name, email, password" };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    set.status = 400;
    return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }

  const passwordHash = await Bun.password.hash(password);
  if (isEmailTaken(email)) {
    set.status = 409;
    return { error: "Email is already in use" };
  }

  // Create new user
  const newUser: UserResponse = { id: nextUserId(), name, email, role: "user" };
  users.push(newUser);
  passwordHashes.set(newUser.id, passwordHash);
  set.status = 201;

  return {
    success: true,
    data: newUser,
  };
};

/**
 * Update an existing user (admin or the user themselves)
 */
export const updateUser = async (context: Context) => {
  const userId = Number(context.params.id);
  const denied = denyAccess(context, userId);
  if (denied) return denied;

  const { set } = context;
  // Only these fields can be changed, anything else in the body is ignored
  const { name, email, password } = context.body as UpdateUserRequest;

  if (password && password.length < MIN_PASSWORD_LENGTH) {
    set.status = 400;
    return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }
  const passwordHash = password && (await Bun.password.hash(password));

  const user = users.find((u) => u.id === userId);
  if (!user) {
    set.status = 404;
    return { error: "User not found" };
  }
  if (email && isEmailTaken(email, userId)) {
    set.status = 409;
    return { error: "Email is already in use" };
  }

  // Update user
  if (name) user.name = name;
  if (email) user.email = email;
  if (passwordHash) passwordHashes.set(userId, passwordHash);

  return {
    success: true,
    data: user,
  };
};

/**
 * Delete a user by ID (admin or the user themselves)
 */
export const deleteUser = (context: Context) => {
  const userId = Number(context.params.id);
  const denied = denyAccess(context, userId);
  if (denied) return denied;

  const userIndex = users.findIndex((u) => u.id === userId);
  if (userIndex === -1) {
    context.set.status = 404;
    return { error: "User not found" };
  }

  // Remove user
  users.splice(userIndex, 1);
  passwordHashes.delete(userId);

  return {
    success: true,
    message: "User deleted successfully",
  };
};
