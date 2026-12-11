import { Stack } from "expo-router"

export default function TasksStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#202634" },
      }}
    />
  )
}
