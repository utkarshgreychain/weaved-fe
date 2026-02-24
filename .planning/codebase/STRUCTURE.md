# Directory Structure

## Root Layout

```
weaved-rewrite/
├── backend/              # Express backend server
├── frontend/             # Next.js web application
├── shared/               # Shared types and utilities
├── docs/                 # Design docs and specifications
├── .planning/            # GSD planning artifacts
├── .claude/              # Claude Code configuration
├── package.json          # Monorepo root
├── pnpm-workspace.yaml   # Workspace configuration
└── README.md
```

## Backend Structure

```
backend/
├── src/
│   ├── index.ts              # Server entry point
│   ├── config/               # Configuration management
│   │   ├── env.ts           # Environment variables
│   │   └── constants.ts     # Application constants
│   ├── router/              # Express route definitions
│   │   ├── auth.ts          # /api/auth routes
│   │   ├── documents.ts     # /api/documents routes
│   │   ├── search.ts        # /api/search routes
│   │   ├── chat.ts          # /api/chat routes
│   │   └── sse.ts           # SSE streaming endpoints
│   ├── service/             # Business logic layer
│   │   ├── auth.ts          # Authentication service
│   │   ├── user.ts          # User management
│   │   ├── document.ts      # Document operations
│   │   ├── search.ts        # Search and retrieval
│   │   ├── chat.ts          # Conversation logic
│   │   └── metrics.ts       # Metrics tracking
│   ├── db/                  # Database layer
│   │   ├── client.ts        # Supabase client
│   │   ├── schema.sql       # Database schema
│   │   └── migrations/      # SQL migrations
│   ├── llm/                 # LLM integrations
│   │   ├── factory.ts       # Provider factory
│   │   ├── base.ts          # Base provider interface
│   │   ├── openai.ts        # OpenAI implementation
│   │   ├── claude.ts        # Claude implementation
│   │   └── cohere.ts        # Cohere implementation
│   ├── skills/              # Skill system
│   │   ├── registry.ts      # Skill registry
│   │   ├── base.ts          # Base skill class
│   │   ├── search.ts        # Search skill
│   │   ├── codebase.ts      # Codebase analysis skill
│   │   └── [skill]/         # Individual skill implementations
│   ├── utils/               # Utility functions
│   │   ├── logger.ts        # Logging utilities
│   │   ├── errors.ts        # Error types and handling
│   │   ├── validation.ts    # Input validation
│   │   ├── auth.ts          # Auth helpers
│   │   └── sse.ts           # SSE stream utilities
│   └── middleware/          # Express middleware
│       ├── auth.ts          # Authentication middleware
│       ├── error.ts         # Error handling middleware
│       ├── logging.ts       # Request logging middleware
│       └── cors.ts          # CORS configuration
├── tests/                   # Test files
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── package.json
└── tsconfig.json
```

## Frontend Structure

```
frontend/
├── src/
│   ├── app/                 # Next.js app directory
│   │   ├── layout.tsx       # Root layout
│   │   ├── page.tsx         # Home page
│   │   ├── dashboard/       # Dashboard routes
│   │   ├── chat/            # Chat routes
│   │   ├── documents/       # Document management
│   │   └── auth/            # Authentication pages
│   ├── components/          # React components
│   │   ├── shared/          # Reusable components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Button.tsx
│   │   │   └── Card.tsx
│   │   ├── chat/            # Chat-specific components
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── InputBox.tsx
│   │   │   └── StreamingMessage.tsx
│   │   ├── documents/       # Document management
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentUpload.tsx
│   │   │   ├── DocumentViewer.tsx
│   │   │   └── SearchResults.tsx
│   │   └── auth/            # Authentication
│   │       ├── LoginForm.tsx
│   │       ├── SignupForm.tsx
│   │       └── ProtectedRoute.tsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.ts       # Authentication state
│   │   ├── useChat.ts       # Chat state management
│   │   ├── useFetch.ts      # Data fetching
│   │   ├── useSSE.ts        # SSE stream handling
│   │   └── useDocuments.ts  # Document state
│   ├── utils/               # Utility functions
│   │   ├── api.ts           # API client
│   │   ├── auth.ts          # Auth utilities
│   │   ├── validation.ts    # Form validation
│   │   └── formatting.ts    # Text formatting
│   ├── context/             # React context
│   │   ├── AuthContext.tsx  # Auth state
│   │   ├── ChatContext.tsx  # Chat state
│   │   └── AppContext.tsx   # Global state
│   ├── styles/              # CSS modules
│   │   ├── globals.css
│   │   ├── components/
│   │   └── pages/
│   └── types/               # TypeScript types
│       └── index.ts         # Shared types
├── public/                  # Static assets
├── __tests__/               # Test files
├── package.json
├── tsconfig.json
├── tailwind.config.js       # Tailwind configuration
└── next.config.js           # Next.js configuration
```

## Shared Structure

```
shared/
├── src/
│   ├── types/               # Shared TypeScript types
│   │   ├── api.ts           # API request/response types
│   │   ├── database.ts      # Database schemas
│   │   ├── auth.ts          # Authentication types
│   │   ├── chat.ts          # Chat/LLM types
│   │   ├── llm.ts           # LLM provider types
│   │   └── index.ts         # Type exports
│   └── utils/               # Shared utilities
│       ├── validation.ts    # Shared validation logic
│       ├── constants.ts     # Shared constants
│       └── index.ts         # Utility exports
├── package.json
└── tsconfig.json
```

## Key Files & Locations

| File | Purpose | Located In |
|------|---------|-----------|
| Database schema | Table definitions, RLS policies | `backend/src/db/schema.sql` |
| Environment config | API keys, URLs, feature flags | `backend/src/config/env.ts` |
| Auth middleware | JWT verification, session handling | `backend/src/middleware/auth.ts` |
| API client | Fetch wrapper, error handling | `frontend/src/utils/api.ts` |
| Auth context | User state, login/logout logic | `frontend/src/context/AuthContext.tsx` |
| Chat hook | Message management, SSE handling | `frontend/src/hooks/useChat.ts` |
| LLM factory | Provider selection, initialization | `backend/src/llm/factory.ts` |
| Error handler | Global error catching, logging | `backend/src/middleware/error.ts` |
| Skill registry | Skill loading, execution | `backend/src/skills/registry.ts` |

## Naming Conventions

**Files:**
- Components: PascalCase (e.g., `UserProfile.tsx`)
- Utilities: camelCase (e.g., `apiClient.ts`)
- Types: PascalCase (e.g., `UserType.ts`)
- Tests: co-located with source using `.test` or `.spec` suffix

**Directories:**
- Feature directories: kebab-case (e.g., `user-profile/`)
- Type directories: lowercase (e.g., `types/`)
- Utility directories: lowercase (e.g., `utils/`)

**Imports:**
- Absolute imports using path aliases (e.g., `@/components/Button`)
- Group imports: external, internal, relative
- Sort alphabetically within groups

## Monorepo Layout

**Package management:** pnpm workspaces
**Common dependencies:** Installed at root
**Workspace packages:**
- `backend` — Express server
- `frontend` — Next.js application
- `shared` — Shared types and utilities

**Root scripts:**
```json
{
  "dev": "pnpm -r dev",           // Run all dev servers
  "build": "pnpm -r build",       // Build all packages
  "test": "pnpm -r test",         // Run all tests
  "lint": "pnpm -r lint"          // Lint all packages
}
```

---
*Last updated: 2025-02-25 after codebase mapping*
