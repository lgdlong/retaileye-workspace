import { Redirect, Stack } from "expo-router"
import { getMobileAccessToken } from "@/lib/api"

export default function AppGroupLayout() {
  const hasToken = Boolean(getMobileAccessToken())

  if (!hasToken && process.env.EXPO_PUBLIC_REQUIRE_AUTH === "true") {
    return <Redirect href="/(auth)/login" />
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#202634" },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="analysis/[captureId]" />
      <Stack.Screen name="refill-run" />
      <Stack.Screen
        name="capture"
        options={{
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="restock"
        options={{
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
        }}
      />
    </Stack>
  )
}
