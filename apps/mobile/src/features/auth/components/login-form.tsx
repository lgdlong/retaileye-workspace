import { LoginRequestSchema } from "@retaileye/shared"
import { useRouter } from "expo-router"
import { Eye, EyeOff } from "lucide-react-native"
import { type ComponentRef, useRef, useState } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { useMobileLoginMutation } from "../api/use-auth"

export function MobileLoginForm() {
  const router = useRouter()
  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const loginMutation = useMobileLoginMutation()

  function handleSubmit() {
    setValidationError(null)
    const parsed = LoginRequestSchema.safeParse({ email: email.trim(), password })
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Dữ liệu đăng nhập không hợp lệ")
      return
    }
    loginMutation.mutate(parsed.data, {
      onSuccess: () => {
        router.replace("/(app)/(tabs)")
      },
    })
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Đăng nhập RetailEye</Text>
          <Text style={styles.subtitle}>Nhân viên cửa hàng · thao tác nhanh tại kệ</Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#7F838E"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordInputRef.current?.focus()}
            value={email}
            onChangeText={setEmail}
          />

          <View style={styles.passwordWrapper}>
            <TextInput
              ref={passwordInputRef}
              style={styles.passwordInput}
              placeholder="Mật khẩu"
              placeholderTextColor="#7F838E"
              autoComplete="password"
              textContentType="password"
              secureTextEntry={!showPassword}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable
              style={styles.eyeButton}
              onPress={() => setShowPassword((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              hitSlop={8}
            >
              {showPassword ? (
                <EyeOff size={20} color="#A9ACB3" strokeWidth={2} />
              ) : (
                <Eye size={20} color="#A9ACB3" strokeWidth={2} />
              )}
            </Pressable>
          </View>

          {validationError ? <Text style={styles.error}>{validationError}</Text> : null}
          {loginMutation.isError ? (
            <Text style={styles.error}>{loginMutation.error.message}</Text>
          ) : null}

          <Pressable
            style={[styles.button, loginMutation.isPending && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loginMutation.isPending}
            accessibilityRole="button"
            accessibilityLabel="Đăng nhập"
          >
            <Text style={styles.buttonText}>
              {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#293042",
    borderColor: "#545968",
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    gap: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
  },
  subtitle: {
    color: "#A9ACB3",
    fontSize: 13.2,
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
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#202634",
    borderColor: "#545968",
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 48,
  },
  passwordInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  eyeButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "#D9534F",
    fontSize: 12.5,
  },
  button: {
    backgroundColor: "#3F80EA",
    borderRadius: 8,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
})
