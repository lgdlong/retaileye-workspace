import { formatCurrencyVnd } from "@retaileye/shared"
import { Link } from "expo-router"
import { StyleSheet, Text, View } from "react-native"

export default function MobileHomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>RetailEye Mobile</Text>
      <Text style={styles.subtitle}>Doanh thu mẫu: {formatCurrencyVnd(18_450_000)}</Text>
      <Link href="/(auth)/login" style={styles.link}>
        Đi tới màn hình đăng nhập
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#202634",
    padding: 24,
    justifyContent: "center",
    gap: 10,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "500",
  },
  subtitle: {
    color: "#A9ACB3",
    fontSize: 14,
    fontWeight: "400",
  },
  link: {
    color: "#3F80EA",
    fontSize: 14,
    fontWeight: "500",
    marginTop: 8,
  },
})
