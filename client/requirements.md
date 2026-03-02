## Packages
framer-motion | Page transitions, smooth hover animations, and micro-interactions
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge tailwind classes without style conflicts
lucide-react | Beautiful, consistent icons for the UI

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
}

Tailwind Config - extend colors (if not already handled by index.css):
No strict requirement, but relies on standard HSL CSS variables.

Integration Assumptions:
- Uses @assets/logo.svg for the brand logo.
- Uses @assets/screenshot-1772424813983.png as a placeholder for server banners.
- API endpoints are structured exactly as defined in @shared/routes.
