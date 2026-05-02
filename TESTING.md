# Testing Strategy & CI/CD Implementation

## Overview

This document describes the comprehensive testing and CI/CD pipeline implemented for Books for Tube.

## Testing Stack

- **Vitest** - Modern, fast test runner with native ESM support
- **React Testing Library** - Component testing following best practices  
- **MSW (Mock Service Worker)** - API mocking
- **Playwright** - Cross-browser E2E testing
- **@vitest/ui** - Visual test debugging interface

## Test Directory Structure

```
test/
├── unit/              # Unit tests (TDD)
│   ├── stories.test.ts
│   └── googleMaps.test.ts
├── integration/       # Integration tests (TDD)
│   ├── transit-api.test.ts
│   └── stories-api.test.ts
├── components/        # Component tests (BDD)
│   └── HomePage.test.tsx
└── e2e/              # End-to-end tests
    └── user-flow.spec.ts
```

## Test Coverage

### Unit Tests (18 tests)
**File:** `test/unit/stories.test.ts`
- Tests story parsing and filtering utilities
- 100% coverage of `lib/stories.ts`
- Validates frontmatter parsing, duration matching, and content validation

**File:** `test/unit/googleMaps.test.ts` (10 tests)
- Tests Google Maps API client
- 100% coverage of `lib/googleMaps.ts`
- Mocks API responses and tests error handling

### Integration Tests (24 tests)
**File:** `test/integration/transit-api.test.ts` (11 tests)
- Tests `/api/transit` POST endpoint
- 100% coverage of API route
- Tests valid requests, invalid inputs, API failures

**File:** `test/integration/stories-api.test.ts` (13 tests)
- Tests `/api/stories` GET endpoint  
- 100% coverage of API route
- Tests duration filtering, tolerance, edge cases

### Component Tests (24 tests)
**File:** `test/components/HomePage.test.tsx`
- Tests main application UI
- 98.14% coverage of `app/page.tsx`
- Tests form submission, GPS, story display, downloads

### E2E Tests (Playwright)
**File:** `test/e2e/user-flow.spec.ts`
- Complete user journey testing
- Tests across Chromium, Firefox, WebKit
- Mobile, tablet, desktop viewports
- API mocking for consistent tests

## Coverage Statistics

```
Total Coverage: 99.17% statements
Branch Coverage: 88.05%
Function Coverage: 96.42%
Total Tests: 76 passing
```

### Coverage by File:
- `app/page.tsx` - 98.14%
- `app/api/stories/route.ts` - 100%
- `app/api/transit/route.ts` - 100%
- `lib/googleMaps.ts` - 100%
- `lib/stories.ts` - 100%

## CI/CD Pipeline

### GitHub Actions Workflow
**File:** `.github/workflows/test.yml`

**On every push and pull request:**
1. Install dependencies
2. Run Vitest unit & integration tests
3. Generate coverage report
4. Install Playwright browsers
5. Run E2E tests across browsers
6. Upload test reports as artifacts
7. Build Next.js application
8. ⚠️ **Deployment blocked if any tests fail**

### AWS Amplify Integration
**File:** `terraform/amplify.tf`

**Updated build spec:**
- Tests run again in Amplify environment
- `npm run test:run` executes before build
- Build only proceeds if tests pass
- Failed tests prevent deployment

## Test Commands

```bash
# Unit & Integration Tests
npm test              # Watch mode
npm run test:run      # Run once
npm run test:coverage # With coverage
npm run test:ui       # Visual UI

# E2E Tests  
npm run test:e2e       # Run all E2E tests
npm run test:e2e:ui    # With Playwright UI
npm run test:e2e:debug # Debug mode
```

## Test Strategy

### Backend (TDD - Test-Driven Development)
- Write tests first for utilities and API routes
- Utilities: `lib/stories.ts`, `lib/googleMaps.ts`
- API Routes: `/api/transit`, `/api/stories`
- Focus: Business logic, error handling, edge cases

### Frontend (BDD - Behavior-Driven Development)
- Write scenario-based tests for components
- Component: `app/page.tsx`
- Focus: User interactions, UI states, accessibility

### E2E (User Journey Testing)
- Test complete workflows end-to-end
- Mock external APIs for consistency
- Test across browsers and viewports
- Focus: Real user scenarios, integration points

## Mocking Strategy

### File System Mocking
```typescript
vi.mock('fs', () => ({
  default: {
    readdirSync: vi.fn(),
    readFileSync: vi.fn(),
  },
}));
```

### API Mocking
```typescript
vi.mock('@googlemaps/google-maps-services-js', () => ({
  Client: vi.fn(() => ({
    directions: vi.fn(),
  })),
}));
```

### Fetch Mocking
```typescript
global.fetch = vi.fn();
```

## Deployment Gates

### Pre-Deployment Checks
✅ All unit tests pass  
✅ All integration tests pass  
✅ All component tests pass  
✅ All E2E tests pass  
✅ Code coverage meets threshold  
✅ Build succeeds without errors  

### Deployment Flow
```
Push to main
  ↓
GitHub Actions runs tests
  ↓
Tests pass? → Yes → Trigger Amplify
              No  → Block deployment
  ↓
Amplify runs tests again
  ↓
Tests pass? → Yes → Build & Deploy
              No  → Abort build
```

## Test Maintenance

### Adding New Tests
1. Create test file in appropriate directory
2. Follow existing patterns and conventions
3. Mock external dependencies
4. Ensure tests are isolated and deterministic
5. Run `npm run test:coverage` to verify coverage

### Updating Existing Tests
1. Keep tests synchronized with implementation
2. Update mocks when API contracts change
3. Maintain high coverage (aim for 90%+)
4. Fix flaky tests immediately

## Benefits

✅ **Prevents broken deployments** - Tests gate deployment  
✅ **Fast feedback** - Vitest provides instant results  
✅ **High confidence** - 99% coverage ensures quality  
✅ **Cross-browser** - Playwright tests on all major browsers  
✅ **Documentation** - Tests serve as living documentation  
✅ **Refactoring safety** - Change code with confidence  

## Future Improvements

- [ ] Add visual regression testing
- [ ] Set up automated performance testing
- [ ] Add accessibility (a11y) testing with axe-core
- [ ] Implement mutation testing
- [ ] Add test coverage trending over time
- [ ] Set up test result notifications

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
