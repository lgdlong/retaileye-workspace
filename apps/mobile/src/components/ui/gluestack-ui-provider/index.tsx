import { OverlayProvider } from "@gluestack-ui/core/overlay/creator"
import { ToastProvider } from "@gluestack-ui/core/toast/creator"
import type { PropsWithChildren } from "react"
import { View, type ViewProps } from "react-native"

export interface GluestackUIProviderProps extends PropsWithChildren {
  style?: ViewProps["style"]
  className?: string
}

export function GluestackUIProvider({
  children,
  style,
  className = "flex-1 bg-canvas",
}: GluestackUIProviderProps) {
  return (
    <View style={[{ flex: 1, backgroundColor: "#202634" }, style]} className={className}>
      <OverlayProvider>
        <ToastProvider>{children}</ToastProvider>
      </OverlayProvider>
    </View>
  )
}
