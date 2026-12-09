import {
  type AuthSession,
  AuthSessionSchema,
  type LoginRequest,
  LoginRequestSchema,
  type User,
  UserSchema,
} from "@retaileye/shared"
import type { ApiClient } from "../client"

export function createAuthEndpoints(client: ApiClient) {
  return {
    login(payload: LoginRequest): Promise<AuthSession> {
      const validated = LoginRequestSchema.parse(payload)
      return client.request("/auth/login", {
        method: "POST",
        body: validated,
        responseSchema: AuthSessionSchema,
      })
    },
    me(signal?: AbortSignal): Promise<User> {
      return client.request("/auth/me", {
        method: "GET",
        signal,
        responseSchema: UserSchema,
      })
    },
  }
}
