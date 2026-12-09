import { LoginRequestSchema } from "@retaileye/shared"
import { useState } from "react"
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import { useMobileLoginMutation } from "../api/use-auth"

export function MobileLoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [validationError, setValidationError] = useState<string | null>(null)
  const loginMutation = useMobileLoginMutation()

  function handleSubmit() {
    setValidationError(null)
    const parsed = LoginRequestSchema.safeParse({ email, password })
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Dữ liệu đăng nhập không hợp lệ")
      return
    }
    loginMutation.mutate(parsed.data)
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Đăng nhập RetailEye</Text>
      <Text style={styles.subtitle}>Quản lý cửa hàng mọi lúc trên thiết bị di động.</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#7F838E"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        placeholderTextColor="#7F838E"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {validationError ? <Text style={styles.error}>{validationError}</Text> : null}
      {loginMutation.isError ? (
        <Text style={styles.error}>{loginMutation.error.message}</Text>
      ) : null}

      <Pressable style={styles.button} onPress={handleSubmit} disabled={loginMutation.isPending}>
        <Text style={styles.buttonText}>
          {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
        </Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#293042",
    borderColor: "#545968",
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    gap: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
  },
  subtitle: {
    color: "#7F838E",
    fontSize: 13,
    fontWeight: "400",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#202634",
    borderColor: "#545968",
    borderWidth: 1,
    borderRadius: 8,
    color: "#FFFFFF",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  error: {
    color: "#D9534F",
    fontSize: 12.5,
  },
  button: {
    backgroundColor: "#3F80EA",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
})
