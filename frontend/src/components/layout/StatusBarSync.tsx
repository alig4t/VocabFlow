import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { useTheme, type ResolvedTheme } from "./ThemeProvider";

interface StatusBarSpec {
  darkIcons: boolean;
}

/*
  The status bar is always a transparent overlay on top of the WebView
  (edge-to-edge); icon color per theme is the only thing left to configure.
  Top inset is handled in CSS via --safe-top (see src/lib/safeArea.ts).
*/
const BACKGROUND: Record<ResolvedTheme, StatusBarSpec> = {
  light: { darkIcons: true },
  dark: { darkIcons: false },
  study: { darkIcons: true },
};

/** Pages that open with the gold field behind the status bar. */
function opensOnGold(pathname: string): boolean {
  return pathname === "/dashboard";
}

/** StatusBarSync for routed pages: follows the page as well as the theme. */
export function RoutedStatusBarSync() {
  const { pathname } = useLocation();
  return <StatusBarSync onGold={opensOnGold(pathname)} />;
}

/**
 * Keeps the Android status bar transparent (edge-to-edge) with theme-matched
 * icon colors. Renders nothing. No-op on the web — every call is native-only
 * and failure-tolerant.
 */
export function StatusBarSync({ onGold = false }: { onGold?: boolean }) {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cancelled = false;
    import("@capacitor/status-bar")
      .then(({ StatusBar, Style }) => {
        if (cancelled) return;
        const spec = BACKGROUND[resolvedTheme];
        // Always edge-to-edge: the WebView draws under a transparent status
        // bar on every Android version (on 15+ edge-to-edge is enforced
        // anyway and overlay:false is ignored). The layout pads its top edge
        // with the CSS --safe-top variable instead (native insets injected by
        // src/lib/safeArea.ts, falling back to env() / 0 on the web).
        StatusBar.setOverlaysWebView({ overlay: true }).catch(() => undefined);
        // Android style mapping (per the plugin's native source):
        // Style.Light = light status bar → DARK icons; Style.Dark → LIGHT icons.
        StatusBar.setStyle({
          style: spec.darkIcons || onGold ? Style.Light : Style.Dark,
        }).catch(() => undefined);
        StatusBar.setBackgroundColor({ color: "#00000000" }).catch(
          () => undefined,
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [resolvedTheme, onGold]);

  return null;
}
