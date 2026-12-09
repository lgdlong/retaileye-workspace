import { createApiClient, createAuthEndpoints } from "@retaileye/api-client"

let inMemoryToken: string | null = null

export function getMobileAccessToken(): string | null {
  return inMemoryToken
}

export function setMobileAccessToken(token: string | null): void {
  inMemoryToken = token
}

export const apiClient = createApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1",
  getAccessToken: getMobileAccessToken,
})

export const authApi = createAuthEndpoints(apiClient)
