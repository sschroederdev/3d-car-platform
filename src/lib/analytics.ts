// Thin wrapper so the analytics provider (Plausible, Cloudflare) can change without touching UI code.
declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Record<string, string> }) => void;
  }
}

export function track(event: string, props?: Record<string, string>) {
  window.plausible?.(event, { props });
}
