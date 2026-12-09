import { Redirect, Stack } from "expo-router"
import { getMobileAccessToken } from "@/lib/api"

export default function AppGroupLayout() {
  // Replace with real session hydration from SecureStore when auth backend is ready.
  const hasToken = Boolean(getMobileAccessToken())

  if (!hasToken && process.env.EXPO_PUBLIC_REQUIRE_AUTH === "true") {
    return <Redirect href="/(auth)/login" />
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#293042" },
        headerTintColor: "#FFFFFF",
        contentStyle: { backgroundColor: "#202634" },
      }}
    />
  )
}
