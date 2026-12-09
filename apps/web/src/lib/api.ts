import { createApiClient, createAuthEndpoints } from "@retaileye/api-client"

const ACCESS_TOKEN_KEY = "retaileye_access_token"

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function setStoredAccessToken(token: string | null): void {
  if (typeof window === "undefined") return
  if (token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token)
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  }
}

export const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1",
  getAccessToken: getStoredAccessToken,
})

export const authApi = createAuthEndpoints(apiClient)
