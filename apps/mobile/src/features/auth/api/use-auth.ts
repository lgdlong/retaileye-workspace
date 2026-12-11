import type { LoginRequest } from "@retaileye/shared"
import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import { authApi, setMobileAccessToken } from "@/lib/api"

export const mobileAuthKeys = {
  all: ["auth"] as const,
  me: () => [...mobileAuthKeys.all, "me"] as const,
}

export const mobileMeQueryOptions = () =>
  queryOptions({
    queryKey: mobileAuthKeys.me(),
    queryFn: ({ signal }) => authApi.me(signal),
    retry: false,
  })

export function useMobileLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: LoginRequest) => {
      if (!process.env.EXPO_PUBLIC_API_BASE_URL) {
        return {
          accessToken: `mock-staff-token-${Date.now()}`,
          user: {
            id: "staff-1",
            email: payload.email,
            name: "Nguyễn Văn A",
            role: "STORE_STAFF",
          },
        }
      }
      return authApi.login(payload)
    },
    onSuccess: (session) => {
      setMobileAccessToken(session.accessToken)
      queryClient.setQueryData(mobileAuthKeys.me(), session.user)
    },
  })
}

export function useMobileLogout() {
  const queryClient = useQueryClient()

  return () => {
    setMobileAccessToken(null)
    queryClient.clear()
  }
}
