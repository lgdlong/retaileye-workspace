import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { AppState, type AppStateStatus } from "react-native"

/**
 * Controls camera activation based on both navigation focus and OS AppState.
 * Releases camera hardware and flash when switching tabs or backgrounding the app.
 */
export function useActiveCamera() {
  const [isFocused, setIsFocused] = useState(false)
  const [appState, setAppState] = useState<AppStateStatus>(
    (AppState.currentState as AppStateStatus | null) ?? "active",
  )

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true)
      return () => {
        setIsFocused(false)
      }
    }, []),
  )

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      setAppState(nextState)
    })
    return () => {
      subscription.remove()
    }
  }, [])

  return isFocused && appState === "active"
}
