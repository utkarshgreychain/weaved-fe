# CLAUDE.md

## What This Project Is

A frontend application that connects to a FastAPI backend via SSE streaming endpoints. It handles user auth, document uploads, chat interactions, and skill configuration. The UI should feel minimal, clean, and polished.

---

## Tech Stack

- React (or Next.js if specified) with TypeScript.
- Tailwind CSS for all styling. No custom CSS files unless absolutely unavoidable.
- Supabase client SDK for auth (email + Google OAuth). Auth tokens are passed to the backend on every API call.
- SSE for streaming responses from the backend.

---

## Design Philosophy

- **Always reference the design assets.** The `assets/` folder at the project root contains reference images for the UI. Before building or modifying any screen, check the relevant reference image and match it as closely as possible. Don't improvise the design — follow the references.
- **Material Design as the base.** Use Material Design principles for spacing, elevation, typography, and component behavior. Use a third-party component library that follows Material Design (like MUI) or build Tailwind components that respect Material Design guidelines. Keep it minimal — no unnecessary decoration, shadows, or color.
- **Minimalism first.** Every element on screen should have a purpose. If it doesn't serve the user, remove it. Favor whitespace, clean typography, and clear hierarchy.

---

## Responsiveness (Non-Negotiable)

Every single page and component must be fully responsive across mobile, tablet, and desktop. No exceptions.

- Use Tailwind's responsive prefixes (sm, md, lg, xl, 2xl) consistently.
- Design mobile-first, then scale up.
- Test layouts mentally at 320px, 768px, 1024px, and 1440px widths.
- Navigation should adapt — use drawers or bottom nav on mobile, sidebars on desktop.
- Touch targets on mobile should be at least 44x44px.
- Don't just hide things on mobile. Redesign the layout so it works naturally at every size.

---

## Component Architecture

- **Keep components small and reusable.** Each component should do one thing well. If a component is handling multiple responsibilities, split it.
- **Separate logic from presentation.** Use custom hooks for data fetching, state management, and side effects. Keep components focused on rendering.
- **Build a shared component library.** Things like buttons, inputs, modals, cards, loaders, and error states should be reusable components used everywhere. Don't rebuild the same button in three different places.
- **Props over hardcoding.** Components should accept props for variations (size, color, disabled state, etc.) instead of creating separate components for each variant.
- **Compose, don't nest deeply.** Prefer composition patterns. If a component tree goes more than 3-4 levels deep, reconsider the structure.

---

## Styling with Tailwind

- Use Tailwind utility classes for all styling. Avoid inline styles and custom CSS.
- Use the Tailwind config to define the project's design tokens — colors, fonts, spacing scale, breakpoints. Don't use arbitrary values when a token exists.
- Keep class lists readable. If a class list gets excessively long, extract the element into its own component rather than cramming 20 classes onto one div.
- Use Tailwind's `@apply` sparingly and only in shared component styles if needed.
- Follow a consistent spacing and sizing scale across the entire app.

---

## Error Handling (Non-Negotiable)

Every user-facing interaction that involves async operations must have error handling. No exceptions.

- **API calls:** Always handle failure states. Show meaningful error messages to the user, not raw error text or blank screens.
- **Loading states:** Every async operation needs a loading indicator. Users should never wonder if something is happening.
- **Empty states:** Every list or data view needs an empty state. Don't show a blank page when there's no data — show a helpful message or illustration.
- **SSE streams:** Handle connection drops, timeouts, and malformed events gracefully. Retry with backoff where appropriate. Show the user when the stream has disconnected.
- **Form validation:** Validate inputs on the client side before submitting. Show inline errors next to the relevant fields, not a generic toast.
- **Auth errors:** Handle expired tokens, invalid sessions, and auth failures by redirecting to login with a clear message. Don't just show a 401 error.
- **Boundaries:** Use error boundaries to catch rendering errors and show fallback UI instead of crashing the whole app.

---

## Auth Flow

- Use the Supabase client SDK directly for login, signup, and Google OAuth.
- After auth, store the session/token using Supabase's built-in session management.
- Attach the JWT as a Bearer token in the Authorization header on every backend API call.
- Handle token refresh automatically. If a token expires mid-session, refresh it silently without disrupting the user.
- Protect routes — unauthenticated users should be redirected to login. Don't just hide UI elements; guard the routes themselves.

---

## SSE Integration

- Use EventSource or a lightweight SSE library to connect to the backend's streaming endpoints.
- Since the backend uses POST for SSE, you may need a fetch-based SSE approach (EventSource only supports GET). Use a library or utility that supports POST-based SSE.
- Always listen for the terminal "done" event to know when the stream is complete.
- Show streamed content progressively as it arrives. Don't buffer everything and dump it at the end.
- Handle disconnections and errors in the stream. Show a reconnecting state or an error message.

---

## File Structure Guidance

- Group by feature, not by type. Keep a feature's components, hooks, types, and utils together rather than scattering them across top-level folders.
- Shared/reusable components live in a common components directory.
- Keep the top-level clean. Don't dump dozens of files in the root of any folder.

---

## Code Standards

- TypeScript strict mode. No `any` types unless genuinely unavoidable (and add a comment explaining why).
- Use named exports, not default exports, for components and hooks.
- All components should have their props typed with an interface or type.
- Use consistent naming — PascalCase for components, camelCase for hooks and utilities, UPPER_SNAKE_CASE for constants.
- Keep files short. If a file is getting beyond 200 lines, it probably needs to be split.

---

## Code Philosophy

- **No dead code.** Don't leave unused components, commented-out blocks, or placeholder files.
- **No premature abstraction.** Don't create a generic wrapper until you've seen the same pattern at least twice.
- **Readable over clever.** Write code that's immediately understandable. Avoid clever one-liners that require a second read.
- **Consistent patterns.** Once a pattern is established (how we fetch data, how we handle forms, how we structure pages), follow it everywhere. Don't introduce a different approach per page.
- **YAGNI.** Don't build features, components, or utilities for hypothetical future use cases.

---

## Things to Watch Out For

- Don't skip error handling on any async operation. Ever.
- Don't forget loading and empty states.
- Don't hardcode colors, spacing, or font sizes — use Tailwind tokens.
- Don't build a component that only works at one screen size.
- Don't ignore the design references in the assets folder.
- Don't mix styling approaches — stick to Tailwind.
- Don't create God components that do everything. Split them.
- Don't let TypeScript `any` leak into the codebase without justification.