export type UserRole = "admin" | "user";

/**
 * Example user response type
 */
export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Example user creation request
 */
export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
}

/**
 * Example user update request. The role can't be changed through the API.
 */
export type UpdateUserRequest = Partial<CreateUserRequest>;

/**
 * Login request type
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Login response type
 */
export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: UserResponse;
  message?: string;
}
