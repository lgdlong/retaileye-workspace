import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query"
import type { LoginRequest } from "@retaileye/shared"
import { authApi, setStoredAccessToken } from "@/lib/api"

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
}

export const meQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => authApi.me(signal),
    retry: false,
  })

export function useLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: (session) => {
      setStoredAccessToken(session.accessToken)
      queryClient.setQueryData(authKeys.me(), session.user)
    },
  })
}
