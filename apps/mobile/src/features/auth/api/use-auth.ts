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
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: (session) => {
      setMobileAccessToken(session.accessToken)
      queryClient.setQueryData(mobileAuthKeys.me(), session.user)
    },
  })
}
