---
name: generate-code-for-api
description: Generate Playwright API test scripts for ERP projects — Zod Schema + Service (extends BaseService) + Fixture + Spec, no Page Object layer. Reads a Swagger/OpenAPI doc (or a manually supplied endpoint list), resolves the real API host (often different from the UI host), and generates request/response schemas, a service class, a fixture, and a spec covering single-endpoint and flow (e2e) tests. Use when user says "gen api test", "automate api test case", "write an api test", "create a test for this api" — or the same request in any other language — or supplies a Swagger/OpenAPI URL.
---

# Skill: Generate API Test Scripts

## Project Structure

```
src/
├── api/
│   ├── schemas/
│   │   ├── common/CommonSchemas.ts        # Shared: error envelope, pagination
│   │   └── {module}/{Feature}Schemas.ts   # Per-endpoint-group Zod schemas
│   └── services/
│       ├── base/BaseService.ts            # GET/POST/PUT/PATCH/DELETE + Zod validate + logging
│       └── {module}/{Feature}Service.ts   # extends BaseService, one method per action
├── fixtures/{module}/api/app.fixture.ts   # Instantiates Service(s), injects into tests
└── tests/{module}/api/{resource}.spec.ts  # Calls Service methods, asserts
```

No Page Object equivalent exists for API — do not invent one. Full rules: `.claude/rules/api_rules.md`.

---

## Step 0 — Clarify inputs

Ask if not already provided:
- **Module/service name?** (e.g. `am`, `hr`, `identity`) — determines target folders and the likely `{module}-svc` host
- **Swagger/OpenAPI URL**, or a manually supplied list of endpoints?
- **Endpoint(s) or tag** to cover
- **Test type**: single-endpoint, flow (e2e), or both? (`.claude/rules/api_rules.md` §2)
- **XRAY-ID** for the spec title, if applicable

**Check `tsconfig.json` before assuming an alias exists.** Path aliases are inconsistent per module in this project — e.g. `identity` has `@api/identity/*` / `@schemas/identity/*`, but a module's fixture layer may have no alias at all (existing `am` UI fixtures are imported by their literal `src/fixtures/am/ui/...` path, not an alias). Add the `@api/{module}/*` / `@schemas/{module}/*` pair if missing (mirror the `identity` entries); for the fixture import, follow whatever convention that module's existing fixtures already use — don't invent a new alias just for this.

---

## Step 1 — Fetch & read the real spec

Follow `.claude/rules/api_rules.md` §4 — fetch the raw OpenAPI JSON via `curl` and parse with Node; never trust the rendered Swagger HTML page (it's a JS shell with no content until executed).

Confirm the real host per §3 — **do not assume the API host equals the UI host.**

If the response `data` shape isn't documented in the spec, get one real sample (ask the user, or make one real call) before proceeding to Step 3 — do not guess field names.

### When the source is a formal requirement (Product Hub or similar) — analyze it first

**The test cases come first; this spec is generated from them, not from the acceptance criteria.** Whenever the source is a formal requirement (Product Hub), run `.claude/skills/generate-test-cases/SKILL.md` — through `/generate-testcases-from-requirement <REQ-ID> api` — before anything here. It confirms the exact requirement id, settles the surface, explains intent/build notes in the user's own language, lists every AC and every business rule, reads the real contract, and writes the cases to `test-cases/<MODULE>/TC_<REQ-ID>.md`. If that file already exists, read it and carry on.

Where a set of cases **already exists** and the question is what it covers before coding — inherited from a developer or from an earlier round — that is `.claude/skills/requirement-coverage-audit/SKILL.md` instead: it maps AC↔case, types each gap (recording vs real vs blocked vs stale) and reads the evidence trail.

Only continue to Step 2 below once the cases are confirmed with the user — do not silently invent a test to paper over a gap, and do not silently skip a case without saying so.

---

## Step 2 — Classify the test(s)

Per `.claude/rules/api_rules.md` §2: single-endpoint or flow. For a flow, write down the call order (which output feeds which next call) before writing any fixture.

---

## Step 3 — Generate Schema

**File:** `src/api/schemas/{module}/{Feature}Schemas.ts`

```ts
import { z } from 'zod';

// NOTE: `code`/`name` here are illustrative placeholders, not a verified field
// list — the real spec only documented the envelope, not the `data` shape
// (see api_rules.md §4 point 4). Replace with real fields once a live 200
// response has actually been seen.
export const CountrySchema = z.object({
  code: z.string(),
  name: z.string(),
});

export const CountriesResponseSchema = z.object({
  success: z.boolean(),
  code: z.number(),
  timestamp: z.number(),
  data: z.array(CountrySchema),
});

export type CountriesResponse = z.infer<typeof CountriesResponseSchema>;
```

Reuse `src/api/schemas/common/CommonSchemas.ts` for envelope/error/pagination shapes — never redefine them per module.

---

## Step 4 — Generate Service

**File:** `src/api/services/{module}/{Feature}Service.ts` — extends `BaseService`. One method per endpoint, named by intent (`getCountries()`, not `get()`).

```ts
import { BaseService } from '@api/base/BaseService';
import { CountriesResponseSchema, type CountriesResponse } from '@schemas/am/ReferenceSchemas';

export class ReferenceService extends BaseService {
  // `BaseService` has no persistent auth state — a call that needs a token
  // takes it as a parameter and forwards it as a header on that one call.
  getCountries(token?: string): Promise<CountriesResponse> {
    return this.get('/v1/reference/countries', CountriesResponseSchema, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  }
}
```

---

## Step 5 — Register fixture

**File:** `src/fixtures/{module}/api/app.fixture.ts`

```ts
import { test as base } from '@playwright/test';
import { ReferenceService } from '@api/am/ReferenceService';
import { EnvManager } from '@utils/EnvManager';

export type ApiFixtures = { referenceService: ReferenceService };

export const test = base.extend<ApiFixtures>({
  // EnvManager.getServiceUrl() — add this helper if it doesn't exist yet
  // (see `.claude/rules/api_rules.md` §3 for the exact implementation).
  referenceService: async ({ request }, use) => {
    await use(new ReferenceService(request, EnvManager.getServiceUrl({ module: 'am' })));
  },
});

export { expect } from '@playwright/test';
```

**For flow (e2e) tests — chain fixtures**, one per step. Each fixture still goes through a Service, never a raw `request.post(...)` — the Service layer is not optional just because the call happens inside a fixture (`.claude/rules/api_rules.md` §1):

```ts
import { AuthService } from '@api/identity/AuthService';
import { ReferenceService } from '@api/am/ReferenceService';

export type ApiFixtures = { authToken: string; referenceService: ReferenceService };

export const test = base.extend<ApiFixtures>({
  authToken: async ({ request }, use) => {
    const authService = new AuthService(request, EnvManager.getServiceUrl({ module: 'identity' }));
    const { accessToken } = await authService.login(EnvManager.get('ADMIN_EMAIL'), EnvManager.get('ADMIN_PASSWORD'));
    await use(accessToken);
  },
  referenceService: async ({ request }, use) => {
    await use(new ReferenceService(request, EnvManager.getServiceUrl({ module: 'am' })));
  },
});
```
Then in the spec, combine them at the point of use — `referenceService.getCountries(authToken)` — rather than threading raw tokens through fixture-to-fixture params when the two calls aren't actually dependent on each other's *output* (only on auth). Only make one fixture destructure another when its input truly is the previous fixture's return value (e.g. an id returned by a create call).

---

## Step 6 — Generate spec

**File:** `src/tests/{module}/api/{resource}.spec.ts` — one file per resource, group by resource not by HTTP method (mirrors `.claude/rules/automation_rules.md` §9 for UI spec grouping).

```ts
// import path: `am` has no `@fixtures/am/*` alias yet — follow its existing
// literal-path convention (see Step 0's tsconfig check), same as its UI specs.
import { test, expect } from 'src/fixtures/am/api/app.fixture';

test.describe('Reference — Countries', () => {
  test('VA2-XXXX: get countries returns a valid ISO list', async ({ referenceService, authToken }) => {
    const result = await referenceService.getCountries(authToken);
    expect(result.httpStatus, "expected 200 OK").toBe(200);
    expect(result.data.length).toBeGreaterThan(0);
  });
});
```

No manual schema-parsing needed in the spec — validation already happened inside the Service call (it throws on a schema mismatch or non-2xx status). But schema validation is NOT a status-code check — always add an explicit `expect(result.httpStatus).toBe(N)` (success) or check `(error as ApiError).status` (error path) alongside the business-meaningful assertions. See `.claude/rules/api_rules.md` §9 — `httpStatus` (real transport status) vs the envelope's own `code` field (can diverge; don't substitute one for the other) and the full error-path pattern.

**Rules:**
- Import from the module's `api/app.fixture` — never `@playwright/test` directly
- Test title carries the real Jira ID (`VA2-XXXX` — check `CLAUDE.md` for the current project key) — no invented placeholders
- When working from a Product Hub requirement, the title instead follows `"{Requirement-ID} / AC{n} / {uc-caseId}: {behavior}"` (`AC{n}` only when the case's own `coversAcIds` names exactly one criterion) — see `.claude/rules/api_rules.md` §8. The `AC{n}` goes in the title string itself, not a comment, so it shows in the HTML report/Test Explorer.
- Full CRUD/lifecycle of one resource lives in one spec file
- Every test has an explicit status-code assertion (`.httpStatus` on success, `(error as ApiError).status` on the error path) — see `.claude/rules/api_rules.md` §9

---

## Step 7 — Run & auto-heal

```bash
npx playwright test src/tests/{module}/api/{resource}.spec.ts
```

| Error type | Cause | Action |
|---|---|---|
| Schema validation failure | App response shape changed, or the doc was wrong | Get a fresh real sample → fix the schema, or file an app bug if the app is wrong |
| 401 / 403 | Auth mechanism assumption is wrong | Recheck `.claude/rules/api_rules.md` §6 |
| Wrong host / connection refused / 404 on every call | Host resolution is wrong | Recheck `.claude/rules/api_rules.md` §3 |
| Assertion mismatch on a specific expected value | App bug | → Jira bug flow (same template as `.claude/commands/generate-automation-api.md` §Jira Bug Logging) |

**Auto-heal loop, max 5 rounds — do not ask the user mid-fix** (same Rule E3 as the UI flow). Ask only when a real response sample is unavailable, or a business rule is genuinely ambiguous.

---

## Step 8 — Cleanup & report

- No `console.log`, no hardcoded absolute URLs outside the Service's resolved host, no commented-out code.
- Schema/Service files reused where an equivalent already exists in `common/` — never duplicate.
- Report: PASS/FAIL, files created, and any doc gaps found (undocumented fields, host mismatch in the original spec, etc.) so the next run doesn't rediscover the same gap.

---

## File checklist

```
src/api/schemas/{module}/{Feature}Schemas.ts     ← new
src/api/services/{module}/{Feature}Service.ts    ← new
src/fixtures/{module}/api/app.fixture.ts         ← new or updated
src/tests/{module}/api/{resource}.spec.ts        ← new
```

## Rules References

- `.claude/rules/api_rules.md` — architecture, host resolution, response envelope, auth
- `.claude/rules/automation_rules.md` — general test-data and independence rules (unchanged for API)
- `.claude/skills/test-data-generator/SKILL.md` — request payload generation
