# 0001: Web app, not desktop

Date: 2026-12-01
Status: accepted

## Context
Owners use the diagram at the car, usually on a phone. Distribution is a link in a forum post.

## Decision
Mobile-first static web app on Cloudflare Pages.

## Consequences
- Zero install, works from a forum link, $0 hosting.
- A desktop build stays cheap: wrap the same `dist/` in Tauri if offline use in a garage becomes a real request. Do not fork the UI for it.
- Offline: add a service worker (PWA) before considering desktop.
