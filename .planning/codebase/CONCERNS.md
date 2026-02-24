# Technical Concerns & Debt

## Critical Risks

### 1. **SSE Streaming on Serverless (Vercel) — HIGH RISK**

**Issue:** Server-Sent Events (SSE) require long-lived connections. Vercel's serverless functions have strict timeout limits (30-60s for standard, 5 min for pro).

**Impact:**
- Chat streams may disconnect mid-stream if LLM takes >30s to respond
- Reconnection logic required but not yet implemented
- User experience breaks on longer requests

**Mitigation:**
- Implement automatic reconnection on client
- Add progress indicators during timeouts
- Consider chunking long responses
- Test timeout boundaries before launch
- Document limits in UI/API docs

**Phase:** Should address in Phase 2 (Chat System)

### 2. **Supabase as Single Point of Failure — HIGH RISK**

**Issue:** All data, authentication, and real-time features depend on Supabase. No fallback.

**Impact:**
- Service outage = complete app outage
- User data access blocked if Supabase down
- No local-first or offline capability
- pgvector performance unknown at scale

**Mitigation:**
- Implement health check endpoints
- Add graceful degradation UI when service unavailable
- Plan multi-region setup for v2
- Monitor pgvector query performance
- Document RTO/RPO requirements

**Phase:** Monitor from v1, plan infrastructure improvements for v2

### 3. **LLM Metrics Tracking Performance — MEDIUM RISK**

**Issue:** Recording every LLM call + token usage to database could create bottleneck at scale.

**Impact:**
- Write amplification (API call + metrics write)
- Slower response times under load
- Database contention

**Mitigation:**
- Batch metrics writes or use async queue
- Consider time-series database for metrics (InfluxDB)
- Add metrics tracking benchmarks
- Implement circuit breaker for metrics failures

**Phase:** Test before shipping to production

### 4. **User Data Isolation Security — MEDIUM RISK**

**Issue:** Multi-user system. Need strict data isolation via RLS policies.

**Impact:**
- SQL injection could expose all user data
- RLS policies must be perfect and tested
- No room for error

**Mitigation:**
- Audit all RLS policies before launch
- Add integration tests verifying data isolation
- Never bypass RLS for "admin" features
- Log all data access attempts
- Regular security audits

**Phase:** Part of Phase 1 (Auth System) — must not launch without this

### 5. **Missing Observability — MEDIUM RISK**

**Issue:** No logging, metrics, or tracing infrastructure defined.

**Impact:**
- Debugging production issues is blind
- Performance regressions undetected
- User issues hard to reproduce

**Mitigation:**
- Add structured logging (Winston/Pino)
- Integrate error tracking (Sentry)
- Add performance monitoring (APM)
- Set up dashboards before launch

**Phase:** Phase 1 (Foundation) or early Phase 2

## Known Gaps

### 1. **Rate Limiting Framework**

**Status:** Not yet implemented
**Need:** Prevent abuse of API endpoints, LLM calls, file uploads
**Approach:** Express rate-limit middleware, per-user + per-IP limits
**Phase:** Should add in Phase 2 (API Security)

### 2. **CI/CD Pipeline**

**Status:** Not yet configured
**Need:** Automated testing, linting, builds
**Approach:** GitHub Actions with test + build + deploy steps
**Phase:** Before Phase 2 execution (setup infrastructure)

### 3. **Database Migrations Strategy**

**Status:** Manual SQL files only
**Need:** Automated migration tracking, rollbacks
**Approach:** Supabase migrations CLI or dedicated tool
**Phase:** Before Phase 2+ (when schema changes mid-project)

### 4. **Error Recovery & Retry Logic**

**Status:** Not comprehensive
**Need:** Exponential backoff, retry budgets for LLM calls, network failures
**Approach:** Dedicated retry utility, circuit breaker pattern
**Phase:** Phase 2 (Robustness)

## Testing Gaps

### 1. **Error Boundaries**

**Status:** Frontend error boundaries not fully tested
**Need:** Test error propagation, fallback UI rendering
**Phase:** Phase 3 (Frontend Polish)

### 2. **SSE Reconnection**

**Status:** Logic not yet implemented
**Need:** Test EventSource close/reconnect cycles
**Phase:** Phase 2 (Chat System) — critical

### 3. **Authentication Edge Cases**

**Status:** Basic flow tested, edge cases may be missing
**Need:** Token expiry, refresh logic, concurrent requests
**Phase:** Phase 1 (Auth System) verification

### 4. **Database Concurrency**

**Status:** Unknown
**Need:** Test concurrent writes, row locks, transaction isolation
**Phase:** Before launch

## Performance Unknowns

### 1. **pgvector Query Performance at Scale**

**Issue:** Vector search with high-dimensional embeddings (1536-dim for OpenAI) performance untested
**Risk:** Could bottleneck search results if >10k documents
**Mitigation:** Benchmark with production-like data early
**Phase:** Phase 3 (Search) — include performance testing

### 2. **Concurrent Chat Streams**

**Issue:** Multiple SSE streams with LLM calls — behavior under load unknown
**Risk:** Connection limits, memory usage, database contention
**Mitigation:** Load test before launch
**Phase:** Phase 4 (Chat) — include stress testing

### 3. **File Upload Handling**

**Issue:** Large file uploads (max 100MB) — network timeout risk
**Risk:** Incomplete uploads, cleanup failures
**Mitigation:** Implement chunked uploads, resume capability
**Phase:** Phase 3 (Documents)

## Security Considerations

### 1. **API Key Management**

**Status:** Environment variables only
**Concern:** Keys in git history if committed by accident
**Mitigation:**
- Never commit `.env`
- Use GitHub secrets for CI/CD
- Rotate keys regularly
- Audit key usage

### 2. **Token Expiration**

**Status:** JWT tokens used for auth
**Concern:** Token theft, hijacking
**Mitigation:**
- Short TTL (15-30 min)
- Refresh token in secure cookie
- Verify token signature on every request
- Revocation mechanism for logout

### 3. **CORS & CSRF**

**Status:** Needs careful configuration
**Concern:** Cross-origin attacks
**Mitigation:**
- Strict CORS policy (frontend URL only)
- CSRF tokens for state-changing requests
- SameSite cookie attribute

### 4. **Input Validation**

**Status:** Must be comprehensive
**Concern:** Injection attacks (SQL, XSS, prompt injection)
**Mitigation:**
- Validate all user input on backend
- Sanitize HTML before rendering
- Use parameterized queries (Supabase client does this)
- Rate limit validation failures

## Dependencies to Monitor

| Dependency | Risk | Mitigation |
|-----------|------|-----------|
| Supabase | Single provider | Plan alternatives for v2 |
| OpenAI/Claude/Cohere | Outages, API changes | Factory pattern for switching |
| Next.js | Major version upgrades | Stay on LTS, test before upgrading |
| Vercel | Deployment platform | Ensure escape hatch exists |
| pgvector | Extension stability | Monitor Postgres versions |

## Recommended Phase Actions

### Phase 1 (Foundation)
- ✓ Implement RLS policies with testing
- ✓ Add structured logging
- ✓ Implement error handling middleware
- ✓ Set up basic auth token verification

### Phase 2 (Chat System)
- Test SSE timeout behavior on Vercel
- Implement reconnection logic
- Add metrics tracking performance testing
- Implement rate limiting
- Set up CI/CD pipeline

### Phase 3 (Search)
- Benchmark pgvector performance
- Test vector search with >1k documents
- Implement pagination for large result sets
- Add search query logging for analytics

### Phase 4 (Chat Enhancement)
- Load test concurrent streams
- Verify metrics write performance
- Test file upload reliability
- Complete security audit

---
*Last updated: 2025-02-25 after codebase mapping*
