import { StyleSheet, View } from "react-native"
import { MobileLoginForm } from "@/features/auth"

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <MobileLoginForm />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#202634",
    justifyContent: "center",
    padding: 20,
  },
})
