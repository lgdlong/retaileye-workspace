import { Tabs } from "expo-router"
import { ClipboardCheck, ListChecks } from "lucide-react-native"
import { type ColorValue, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const ACTIVE_TINT = "#599AEA"
const INACTIVE_TINT = "#A9ACB3"

function TabIcon({
  icon: Icon,
  color,
  focused,
}: {
  icon: typeof ClipboardCheck
  color: ColorValue
  focused: boolean
}) {
  const tint = typeof color === "string" ? color : INACTIVE_TINT

  return (
    <View>
      {focused ? <View style={[styles.activeIndicator, { backgroundColor: tint }]} /> : null}
      <Icon size={22} color={tint} strokeWidth={2} />
    </View>
  )
}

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
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={ClipboardCheck} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Cần xử lý",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={ListChecks} color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  activeIndicator: {
    position: "absolute",
    top: -6,
    left: "50%",
    marginLeft: -9,
    width: 18,
    height: 2,
    borderRadius: 1,
  },
})
