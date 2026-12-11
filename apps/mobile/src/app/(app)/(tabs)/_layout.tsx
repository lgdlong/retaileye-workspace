import { Tabs } from "expo-router"
import { Camera, ClipboardCheck, ListChecks } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function StaffTabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#3F80EA",
        tabBarInactiveTintColor: "#7F838E",
        tabBarStyle: {
          backgroundColor: "#293042",
          borderTopColor: "#545968",
          borderTopWidth: 1,
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Ca",
          tabBarIcon: ({ color }) => <ClipboardCheck size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="capture"
        options={{
          title: "Chụp",
          tabBarIcon: ({ color }) => <Camera size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Cần xử lý",
          tabBarIcon: ({ color }) => <ListChecks size={22} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  )
}
