# Coding Conventions

**Analysis Date:** 2026-02-25

## Naming Patterns

**Files:**
- **Backend (Python):** snake_case for all module filenames (e.g., `user_service.py`, `auth_handler.py`)
- **Frontend (TypeScript):** PascalCase for component files (e.g., `UserProfile.tsx`, `ChatInterface.tsx`), camelCase for utility and hook files (e.g., `useAuth.ts`, `apiClient.ts`)
- **Directories:** lowercase with hyphens for features (e.g., `user-management/`, `chat-interface/`), or snake_case for Python packages

**Functions:**
- **Backend (Python):** snake_case (e.g., `get_user_by_id()`, `validate_token()`)
- **Frontend (TypeScript/React):** camelCase for regular functions and hooks (e.g., `fetchUserData()`, `useAuthContext()`), PascalCase for React components (e.g., `UserCard`, `MessageInput`)

**Variables:**
- **Backend (Python):** snake_case for all local variables, parameters, and instance variables (e.g., `user_id`, `auth_token`, `vector_embeddings`)
- **Frontend (TypeScript):** camelCase for variables and constants that are not immutable (e.g., `userData`, `isLoading`)

**Types:**
- **Backend (Python):** PascalCase for classes and dataclasses (e.g., `UserProfile`, `DocumentChunk`, `AuthToken`). Use Pydantic BaseModel and dataclasses for structured data
- **Frontend (TypeScript):** PascalCase for interfaces and types (e.g., `interface UserSession {}`, `type DocumentMetadata = {}`). Use named exports, never default exports for types
- **Frontend (TypeScript):** UPPER_SNAKE_CASE for constants (e.g., `const MAX_FILE_SIZE = 10 * 1024 * 1024`, `const SSE_TIMEOUT = 30000`)

## Code Style

**Formatting:**
- **Backend:** Use `ruff` for formatting and linting. Configuration enforces:
  - 4-space indentation (no tabs)
  - 88-character line length maximum
  - PEP 8 compliance
- **Frontend:** Tailwind CSS for all styling. No custom CSS files unless absolutely unavoidable
  - Use Tailwind utility classes for all styling
  - Extract long class lists into separate components rather than cramming 20 classes onto one element
  - Use Tailwind config to define design tokens (colors, fonts, spacing). Don't use arbitrary values when a token exists

**Linting:**
- **Backend:** `ruff` enforces PEP 8 strictly. Run before committing: `ruff check . && ruff format .`
- **Frontend:** No specific linter mentioned in CLAUDE.md, but TypeScript strict mode is mandatory
  - Enforce no `any` types without justification and comments explaining why
  - Use ESLint with a strict configuration (standard practice for TypeScript projects)

## Import Organization

**Order:**
1. Python standard library imports (backend) / JavaScript built-ins and external packages (frontend)
2. Third-party library imports (numpy, FastAPI, React, etc.)
3. Local/relative imports (own modules, components, utilities)

Separate each group with a blank line.

**Path Aliases:**
- **Frontend:** Use Tailwind config or TypeScript `paths` to define aliases (e.g., `@components`, `@hooks`, `@utils`). Avoid deep relative paths like `../../../components/Button`
- **Backend:** Use absolute imports from package root. No relative imports beyond one level up

## Error Handling

**Patterns:**
- **Backend:**
  - Create centralized exception classes for all application errors (inherit from a base `AppException` class)
  - Use HTTP status codes in exception definitions (e.g., `class UserNotFoundError(AppException): status_code = 404`)
  - Register a global FastAPI exception handler that catches all application exceptions and returns consistent JSON responses
  - Never expose raw Python tracebacks or stack traces to the client
  - Log full exceptions server-side with structured logging
  - Always validate input data and return 400 Bad Request with clear error messages on validation failures

- **Frontend:**
  - Every async operation (API call, data fetch, form submission) must have error handling
  - Always handle failure states and show meaningful error messages to the user, not raw error text or blank screens
  - For API calls: Parse error responses and display user-friendly messages
  - For SSE streams: Handle connection drops, timeouts, and malformed events gracefully
  - Use error boundaries to catch rendering errors and show fallback UI
  - Redirect to login with a clear message on auth errors (401 Unauthorized, token expiration)
  - Show inline form validation errors next to the relevant fields, not a generic toast

## Logging

**Framework:**
- **Backend:** Use Python's `logging` module with structured logging (JSON format for production)
- **Frontend:** Use `console` for development. Consider structured logging for production

**Patterns:**
- **Backend:**
  - Log exceptions with full context and stacktrace server-side only
  - Use INFO level for significant business events (user signup, document upload, LLM calls)
  - Use DEBUG level for detailed flow information (function entry/exit, variable values)
  - Never log sensitive data (passwords, API keys, tokens)
  - Include user_id in logs when relevant for debugging

- **Frontend:**
  - Use `console.log()` for development debugging during development
  - Log errors and warnings to help diagnose client-side issues
  - Never log authentication tokens or sensitive user data

## Comments

**When to Comment:**
- Explain the "why" behind complex logic, not the "what" (code should be self-documenting)
- Document non-obvious algorithm choices or business logic
- Explain workarounds for bugs or limitations in dependencies
- Mark TODOs with a clear description of what needs to be done and why

**JSDoc/TSDoc:**
- **Backend (Python):** Use docstrings on all public functions and classes (Google or NumPy style)
  - Include description, Args, Returns, Raises (exceptions)
  - Example:
    ```python
    def get_user_documents(user_id: str) -> List[Document]:
        """Retrieve all documents for a user.

        Args:
            user_id: The ID of the user.

        Returns:
            List of Document objects owned by the user.

        Raises:
            UserNotFoundError: If user doesn't exist.
        """
    ```

- **Frontend (TypeScript):** Use TSDoc comments for complex functions and all exported components
  - Document props interfaces
  - Include usage examples for complex hooks
  - Example:
    ```typescript
    /**
     * Hook for managing authentication state and operations.
     * @returns Object containing user session, login function, and logout function
     */
    export function useAuth(): UseAuthReturn {
      // ...
    }
    ```

## Function Design

**Size:**
- Keep functions small and focused. A function doing one thing should be <30 lines typically
- If a function grows beyond 50 lines, consider splitting it into smaller, composable functions
- Backend service methods should handle one business operation per function

**Parameters:**
- Use typed parameters (type hints in Python, TypeScript interfaces on frontend)
- Keep parameter lists short (max 3-4 parameters). Use an options object/dataclass for more
- Example (Python):
  ```python
  def create_user(email: str, name: str, auth_provider: str) -> User:
      # OK: 3 parameters

  def process_document(doc_id: str, options: ProcessingOptions) -> DocumentResult:
      # Better: options object for many related parameters
  ```

**Return Values:**
- Always return typed values. No implicit None returns
- Use Union types explicitly if returning multiple possible types: `Union[User, None]` or `Optional[User]`
- For multiple values, return dataclasses/Pydantic models, not tuples
- Frontend: Always return consistent types from hooks (don't mix undefined and null)

## Module Design

**Exports:**
- **Backend (Python):**
  - Export all public APIs at the module level in `__init__.py` files
  - Use `__all__` to define public interface clearly
  - Keep internal utilities private (prefix with `_`)

- **Frontend (TypeScript):**
  - Use named exports ALWAYS. No default exports for components, hooks, or utilities
  - Each file typically exports one primary entity (component or hook) plus helpers
  - Export types alongside implementations
  - Example:
    ```typescript
    export interface UserCardProps {
      userId: string;
      onDelete?: () => void;
    }

    export function UserCard({ userId, onDelete }: UserCardProps) {
      // ...
    }
    ```

**Barrel Files:**
- **Backend:** Use `__init__.py` as barrel files to group related exports
  - Example: `app/services/__init__.py` exports all service classes

- **Frontend:** Create `index.ts` barrel files in feature directories to simplify imports
  - Example: `src/components/index.ts` exports all shared components
  - Avoid over-use; only barrel files for public/shared APIs

## Architecture Layers

**Backend (Router → Service → DB):**
- **Routers:** Thin layer handling only request/response shaping. No business logic. Use FastAPI's `Depends()` for auth, DB client injection
- **Services:** All business logic lives here. Receive typed inputs, return typed outputs. Async methods for I/O operations
- **DB/Client Layer:** Raw Supabase SDK calls. Never called directly from routers. Hidden behind service abstraction
- Never skip layers. Routers must not call Supabase directly

**Frontend (Components → Hooks → Utilities):**
- **Components:** Focus on rendering. Accept props. Call custom hooks for data/state
- **Hooks:** Handle data fetching, state management, side effects. Custom hooks for each domain (useAuth, useFetch, useDocuments)
- **Utilities:** Shared functions, formatting, API clients. No side effects
- Keep components focused on rendering, extract logic to hooks

## Code Philosophy

**No Dead Code:**
- Don't create placeholder endpoints, empty classes, or stubs for future use
- Don't leave commented-out code blocks
- If it's not used right now, don't write it
- Remove code that becomes unused

**No Premature Abstraction:**
- Don't create an ABC (Abstract Base Class) until there are at least two implementations
- One implementation = just use a concrete class
- Wait until a pattern repeats before extracting it into shared code
- Don't pre-build abstractions for imaginary future requirements

**DRY But Not Over-DRY:**
- Shared logic goes in common utilities, services, or custom hooks
- Don't duplicate the same code in multiple places
- But don't prematurely abstract — wait until duplication actually appears before extracting

**Readable Over Clever:**
- Anyone picking up the code should understand it without extra context
- Avoid clever one-liners that require a second read
- Use clear variable and function names
- Prefer explicit over implicit

**Consistent Patterns:**
- Once a pattern is established in a repo, follow it everywhere in that repo
- Don't introduce a second way to do the same thing
- Examples: how to fetch data, how to handle forms, how to structure pages, how to manage state
- Consistency aids maintainability and reduces cognitive load

**YAGNI (You Aren't Gonna Need It):**
- Don't build for hypothetical future requirements
- Don't create generic wrappers "just in case" they're needed
- Build what's needed now, refactor when the need appears

## Type Safety

**Backend (Python):**
- Use type hints on ALL function signatures and return types
- Use Pydantic BaseModel for request/response validation
- Use dataclasses for internal data structures
- Leverage `mypy` or `pyright` for static type checking (optional but recommended)

**Frontend (TypeScript):**
- TypeScript strict mode is mandatory
- All components and functions must have typed props/parameters
- No `any` types without justification and a comment explaining why it's necessary
- Use discriminated unions for state management instead of optional fields
- Example (good):
  ```typescript
  type UserState =
    | { status: 'loading' }
    | { status: 'success'; user: User }
    | { status: 'error'; error: string }
  ```

## Auth & Secrets

**Configuration:**
- **Backend:** Load all config from environment variables using Pydantic BaseSettings/settings
- **Frontend:** Load public config from environment variables (VITE_* or REACT_APP_* prefix)
- Never hardcode secrets, API keys, database URLs, or service endpoints
- Use `.env.example` with all required variables documented (without real values)

**Secrets:**
- Never commit `.env`, `.env.local`, or any file containing real API keys, tokens, or passwords
- Never log or expose tokens, API keys, or passwords in error messages
- Backend validates Supabase JWT tokens on every protected request
- Frontend handles Supabase auth flow and passes JWT in Authorization header

---

*Convention analysis: 2026-02-25*
