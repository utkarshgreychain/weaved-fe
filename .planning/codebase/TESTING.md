# Testing

## Test Framework & Setup

**Backend:**
- Vitest for unit/integration tests
- Supertest for API endpoint testing
- Supabase local testing with Docker
- Node test runner compatibility

**Frontend:**
- Vitest for component/hook tests
- React Testing Library for component testing
- Playwright for E2E tests
- Mock Service Worker (MSW) for API mocking

## File Organization

```
backend/
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   ├── utils/
│   │   └── skills/
│   ├── integration/
│   │   ├── api/
│   │   ├── database/
│   │   └── providers/
│   └── fixtures/
│       ├── mock-data.ts
│       └── test-db.ts
└── src/
   └── *.test.ts (co-located with source)

frontend/
├── __tests__/
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   └── e2e/
└── src/
   └── *.test.tsx (co-located with source)
```

## Test Structure Patterns

**Unit tests:**
```typescript
describe('Service Name', () => {
  describe('methodName', () => {
    it('should [expected behavior] when [condition]', () => {
      // arrange
      // act
      // assert
    })

    it('should handle [error case]', () => {
      // expect error
    })
  })
})
```

**Integration tests:**
- Use test database fixtures
- Mock external providers
- Test full request flow including auth
- Verify database state changes

**Component tests:**
- Test user interactions
- Verify rendered output
- Test hooks in isolation
- Mock API calls with MSW

## Mocking Approaches

**Database:** Supabase test client with seeded fixtures
**LLM Providers:** Mock provider implementations returning fixed responses
**API Calls:** MSW (Mock Service Worker) for realistic HTTP mocking
**Authentication:** Mock JWT tokens and session state
**External APIs:** Stubbed responses based on endpoint

## Fixtures & Test Data

- `test-db.ts` — Set up local Supabase instance
- `mock-data.ts` — Realistic test data for users, documents, queries
- `providers.ts` — Mock OpenAI, Claude, Cohere implementations
- `fixtures/` — Domain-specific test data builders

## Coverage Requirements

- **Unit tests:** >80% coverage for utilities and services
- **Integration tests:** Core API flows and database interactions
- **E2E tests:** Critical user journeys (auth, search, chat)

## Test Types

### Async Testing
- Use `async/await` in test functions
- Wait for promises with `await expect(promise)`
- Test timeouts and reconnection logic explicitly

### Error Testing
- Verify specific error messages
- Test error boundaries in components
- Verify cleanup on error paths

### Parametrized Testing
- Use `it.each()` for multiple scenarios
- Test both success and failure cases
- Vary inputs to test edge conditions

## Supabase Testing

**Local Supabase:**
```bash
supabase start  # Start local instance
npm run test:db  # Run with local database
supabase stop   # Stop after testing
```

**Migrations:**
- Test migrations with empty database
- Verify rollback functionality
- Test concurrent migrations

## LLM Provider Testing

**Mock Implementations:**
- Return predictable responses
- Test streaming (SSE) with chunked data
- Test error recovery and retries
- Verify token counting accuracy

## Test Discovery & Execution

```bash
npm run test          # Run all tests
npm run test:watch   # Watch mode
npm run test:ui      # Vitest UI
npm run test:e2e     # Run E2E tests only
npm run test:cov     # Coverage report
```

**Test matching:**
- Files ending in `.test.ts`, `.test.tsx`, `.spec.ts`
- Tests in `__tests__/` directories
- Co-located tests beside source files

## Common Patterns

**Testing async service calls:**
- Mock the provider
- Wait for state updates
- Verify side effects (database writes, event emissions)

**Testing error boundaries:**
- Wrap component in error boundary
- Throw error from child
- Verify fallback UI renders

**Testing SSE reconnection:**
- Mock EventSource
- Simulate connection close
- Verify reconnection attempts

**Testing authentication:**
- Mock JWT token generation
- Mock session state
- Verify protected routes require auth

---
*Last updated: 2025-02-25 after codebase mapping*
