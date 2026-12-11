import { Tabs } from "expo-router"
import { ClipboardCheck, ListChecks } from "lucide-react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const ACTIVE_TINT = "#599AEA"
const INACTIVE_TINT = "#A9ACB3"

export default function StaffTabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_TINT,
        tabBarInactiveTintColor: INACTIVE_TINT,
        tabBarStyle: {
          backgroundColor: "#293042",
          borderTopColor: "#545968",
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 6),
          paddingTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 0,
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
        name="tasks"
        options={{
          title: "Cần xử lý",
          tabBarIcon: ({ color }) => <ListChecks size={22} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  )
}
