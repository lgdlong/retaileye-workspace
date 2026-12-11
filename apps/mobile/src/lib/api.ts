import { createApiClient, createAuthEndpoints } from "@retaileye/api-client"
import * as SecureStore from "expo-secure-store"
import { Platform } from "react-native"

const ACCESS_TOKEN_KEY = "retaileye.mobile.access_token"

let inMemoryToken: string | null = null
let hydrated = false

export async function hydrateMobileAccessToken(): Promise<string | null> {
  if (hydrated) {
    return inMemoryToken
  }
  hydrated = true
  if (Platform.OS === "web") {
    return inMemoryToken
  }
  try {
    inMemoryToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY)
  } catch {
    inMemoryToken = null
  }
  return inMemoryToken
}

export function getMobileAccessToken(): string | null {
  return inMemoryToken
}

export function setMobileAccessToken(token: string | null): void {
  inMemoryToken = token
  hydrated = true
  if (Platform.OS === "web") {
    return
  }
  if (token) {
    void SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token).catch(() => {})
  } else {
    void SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY).catch(() => {})
  }
}

export const apiClient = createApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1",
  getAccessToken: getMobileAccessToken,
})

export const authApi = createAuthEndpoints(apiClient)
