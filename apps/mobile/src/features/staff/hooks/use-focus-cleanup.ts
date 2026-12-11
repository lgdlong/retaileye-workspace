import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useRef } from "react"
import { BackHandler, Keyboard } from "react-native"

/**
 * Runs cleanup (closing sheets/modals and dismissing keyboard) whenever a screen loses focus.
 * Prevents stale overlays from overlapping the next screen in Expo Router Stack/Tabs.
 */
export function useFocusCleanup(onBlur?: () => void) {
  const onBlurRef = useRef(onBlur)
  useEffect(() => {
    onBlurRef.current = onBlur
  })

  useFocusEffect(
    useCallback(() => {
      return () => {
        Keyboard.dismiss()
        onBlurRef.current?.()
      }
    }, []),
  )
}

/**
 * Prioritizes closing an open bottom sheet / modal on Android hardware Back press
 * before allowing Expo Router to pop the underlying route.
 */
export function useSheetBackHandler(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose()
      return true
    })

    return () => {
      subscription.remove()
    }
  }, [isOpen, onClose])
}
