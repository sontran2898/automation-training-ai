# API Automation Rules

> Applies to REST API test automation (Playwright + Zod). This complements `.claude/rules/automation_rules.md` (general rules, still apply — test independence, traceable data, naming) — this file covers only what's API-specific.

## 1. Architecture — no POM, but BaseService/Schema still sit inside Fixture + Spec

API automation has **no Page Object layer**. There are only 4 building blocks:

```
Schema  (Zod)   src/api/schemas/{module}/*.ts        — shape of a request/response, reusable
Service         src/api/services/{module}/*.ts        — extends BaseService, one method per action
Fixture         src/fixtures/{module}/api/app.fixture.ts — instantiates the Service, injects into tests
Spec            src/tests/{module}/api/*.spec.ts      — calls Service methods, asserts on the result
```

`BaseService` (`src/api/services/base/BaseService.ts`) already exists — never recreate it. It gives every Service GET/POST/PUT/PATCH/DELETE, automatic Zod validation, `Logger.api` logging, and a typed `ApiError` thrown on non-2xx.

**Schema/Service is a layer between the fixture and the raw request — it does not replace fixture or spec.**

| | Without a Service layer | With BaseService/Schema (this project) |
|---|---|---|
| Where the HTTP call happens | Inline in the fixture/spec | Inside a `*Service` method |
| Where the schema lives | Inline `z.object(...)` in the spec | `src/api/schemas/{module}/*.ts`, reusable across specs |
| Fixture's role | Provides `request` / raw setup data | Instantiates `new XxxService(request, host)` |
| Spec's role | Calls `request.get(...)` directly | Calls `xxxService.getSomething()` |

## 2. Test Taxonomy — decide this before writing any code

Every API test is one of two kinds:

### 2a. Single-endpoint test
```
request → response
           ├─ verify status code
           ├─ verify header(s)
           └─ verify response body
                ├─ schema check   → "consumer contract testing" — shape/type only (Zod .parse)
                └─ specific value → exact expected data (toEqual / toMatchObject)
```
Minimum bar for every single-endpoint test: **status code + schema**. Add specific-value assertions only when the test case specifies known expected data.

### 2b. API flow (e2e) test
```
get auth token → call API 1 → (use its output as input) → call API 2 → ...
```
Implement as **fixture chaining** (see `.claude/skills/generate-code-for-api/SKILL.md` §Step 5) — each fixture makes one real call and hands its result to the next through Playwright's fixture dependency graph, not by hand-threading variables through the test body. For a flow with 3+ calls, add a short sequence diagram (mermaid or ASCII) as a comment at the top of the spec file.

## 3. Host resolution — MANDATORY check before generating a Service

> ⚠️ **The API host is usually NOT the UI host.** Confirmed for `am-svc`:
> - UI: `https://am.{tenant}.{stage}.{domain}` (via `EnvManager.getBaseUrl({ module })`)
> - Real backend: `https://{tenant}-monorepo.{stage}.{domain}/am-svc/...`
>
> **Never assume** a Service can rely on the Playwright project's configured `baseURL` (that's the UI origin). Before writing a Service, confirm the real host from the Swagger spec's server info or by asking the user.

`BaseService`'s `basePath` constructor argument accepts either a relative path (`/api`, resolved against the project's configured `baseURL`) **or a full absolute URL** — Playwright's `request.fetch()` treats an absolute URL as-is and ignores the configured `baseURL`. Use the absolute form whenever the service host differs from the UI host:

```ts
new ReferenceService(request, EnvManager.getServiceUrl({ module: 'am' }));
```

If `EnvManager` has no `getServiceUrl()` helper yet, add one following the existing `getBaseUrl()` / `getLoginUrl()` pattern:
```ts
static getServiceUrl(options: { module: VizModuleCode; tenant?: string; stage?: string; domain?: string }): string {
  const tenant = options.tenant ?? this.getTenant();
  const stage = (options.stage ?? this.getStage()).trim();
  const domain = options.domain ?? this.getBaseDomain();
  return `https://${tenant}-monorepo.${stage}.${domain}/${options.module}-svc`;
}
```
Do not hardcode a service host string directly in a Service or fixture — always resolve it through `EnvManager`.

## 4. Getting the real API contract

Swagger UI pages are a JS shell — the page has no spec content until the browser executes it. **Never** rely on WebFetch/browsing the `/swagger` page itself for the actual contract.

1. Fetch the raw doc: `curl -s <host>/<service>-svc/swagger-json -o spec.json` (fallback: `<host>/<service>-svc/swagger/swagger-ui-init.js`, look for the `options.swaggerDoc` variable)
2. Parse with Node, not by eyeballing — for a spec over a few hundred KB, a text/AI read will miss or hallucinate matches:
   ```bash
   node -e '
   const spec = require("./spec.json");
   for (const [path, methods] of Object.entries(spec.paths))
     for (const [method, def] of Object.entries(methods))
       if ((def.tags||[]).includes("YOUR_TAG")) console.log(method, path, def.operationId);
   '
   ```
3. Resolve `$ref` schemas before generating Zod — never leave an unresolved `$ref` in the generated schema.
4. **Doc gaps are common** — many endpoints only document the generic response envelope (see §5) and leave the real `data` shape undocumented. When that happens, get one real sample response (ask the user, or make one real call against QA) before writing the Zod schema for `data` — do not guess field names.

## 5. Response envelope convention

Confirmed pattern across am-svc endpoints:
```json
{ "success": boolean, "code": number, "timestamp": number, "data"?: "..." }
```
Error responses add `errorId`, `message`, `error`, `stack`, `path`. Model this once in `src/api/schemas/common/CommonSchemas.ts` (already has `ApiErrorSchema`) — reuse it, don't redefine per module.

## 6. Auth for API calls

Playwright's `request` fixture inherits the project's configured `storageState` and `baseURL`. If a UI project already sets `storageState` (see `playwright.config.ts`), API calls made through `request` in that project are already authenticated the same way for services that accept the UI's cookies — but **confirm this per service**, don't assume it.

> Confirmed for `am-svc`: a plain unauthenticated call returns `401` with `"Missing Tenant Identifier, in the Bearer token or the X-TENANT-ID"` — meaning `am-svc` expects a **Bearer token and/or an `X-TENANT-ID` header**, not the UI's cookies. Do not reuse the UI's cookie-based storageState for this service; a Service targeting it needs an explicit `Authorization: Bearer <token>` (and/or `X-TENANT-ID`) header, obtained via a login-fixture (see `.claude/skills/generate-code-for-api/SKILL.md` §Step 5 fixture chaining) or an explicit header option on the call.

Always read the exact `401`/`403` error body from a real unauthenticated call before assuming a mechanism — the error message itself usually states what's missing (as it did here). If still unconfirmed for a given service, ask the user rather than guessing.

## 7. Fixture & data rules

- `.claude/rules/automation_rules.md` §2 (traceable data format) and §7 (test independence) apply unchanged.
- Prefer **fixture-chaining** for dependent data (auth token, an entity created as a precondition) over creating it inline in the test body — each fixture makes its own real call and is `test`-scoped by default, so every test gets isolated data automatically.
- `.claude/skills/test-data-generator/SKILL.md` already covers generating request payloads — reuse it, don't duplicate.

## 8. Naming & file layout

| Item | Convention | Example |
|---|---|---|
| Schema file | `src/api/schemas/{module}/{Feature}Schemas.ts` | `ReferenceSchemas.ts` |
| Service file | `src/api/services/{module}/{Feature}Service.ts` | `ReferenceService.ts` |
| API fixture | `src/fixtures/{module}/api/app.fixture.ts` | — |
| Spec file | `src/tests/{module}/api/{resource}.spec.ts` — one file per resource, covering its full lifecycle | `countries.spec.ts` |
| Test title | `"{Requirement-ID} / AC{n} / {uc-caseId}: {behavior}"` when the case maps to one confirmed AC (from the case's own `coversAcIds` in `test-cases/<MODULE>/TC_<REQ-ID>.md`, or from `requirement-coverage-audit`'s AC↔case table when the set was inherited) | `"CMN-F05-R02 / AC1 / uc-1c60608b: a Party of type Person and the Person are ONE record with one identifier"` |

The `AC{n}` segment goes **in the title string itself**, not just a `//` comment above the test — a code comment is invisible in the Playwright HTML report, the VS Code Test Explorer, and any report a PO/dev reads without opening the source file; the title is the only part that reliably surfaces there. Only add it when the AC↔case mapping is actually confirmed (the case names exactly one `ac-…` id) — do not guess an AC number for a case that tests a settled question or general behavior not tied to one specific numbered AC (e.g. HR-F03-R14's Case 1/3/7/8 test settled decisions, not one of its 4 ACs — they carry no `AC{n}` tag). Self-authored tests (no official case) keep whatever label already identifies them (e.g. `"HR-F03-R14 / AC4 self-authored: ..."`) — the `AC{n}` already sits in that label, nothing to add.

Retrofitted 2026-09-20 for `CMN-F05-R02` (person.spec.ts) and `HR-F03-R14`'s AC1/AC2/AC3 cases (legalEntity.spec.ts) as the first instances — not yet applied project-wide; apply it to a requirement's tests whenever its AC↔case table already exists.

## 9. Assertions

- Every test: an EXPLICIT status-code assertion + schema check (schema check happens automatically inside the Service call — a thrown validation error already fails the test). A test with no status-code assertion is incomplete — this was audited and retrofitted across the whole suite on 2026-09-20 after discovering it was silently missing everywhere.
- **Success path:** `BaseService.send()` attaches the real HTTP status (from `response.status()`) as a non-enumerable `httpStatus` property on every successfully-parsed result. Assert on it: `expect(result.httpStatus, "<why>").toBe(201);`.
  - ⚠️ **Do NOT use the envelope's own `code` field for this.** `code` is the app's own self-reported claim inside the JSON body, and it can DIVERGE from the real transport-level status — confirmed live: `POST /am-svc/v1/persons` returns real HTTP 201 but its envelope body says `code: 200`. `httpStatus` is ground truth; `code` is not reliable for this purpose (asserting on `code`'s actual value is fine as a separate, deliberate check of the app's own envelope, but never as a substitute for the real status check).
  - A 2xx with an empty body (e.g. `204 No Content`) parses to `undefined` — `httpStatus` is only attached to object results, so `undefined.httpStatus` throws. For those endpoints assert `await expect(service.method(...)).resolves.toBeUndefined()` instead (confirmed live via `deleteJob`, jobCatalog.spec.ts) — don't guess a status here, verify the endpoint's real behavior first.
  - Determine the expected value from a real run's `📡 [API]` log line, never assume (POST isn't always 201 — verify per endpoint).
- **Error path:** don't rely on `.rejects.toThrow(messageRegex)` alone — it only matches the error's message text, never the status code, so a 400 and a 500 with a coincidentally-similar message would both pass. Use:
  ```ts
  const error = await someService.method(...).catch((e) => e);
  expect(error, "<why>").toBeInstanceOf(ApiError);
  expect((error as ApiError).status, "<why this code>").toBe(422);
  expect((error as ApiError).message).toMatch(/regex, only if the case specifies exact wording/);
  ```
  Import `ApiError` from `@api/base/BaseService`. Determine the real status from the run's `❌ ERROR` log line — don't assume 400/422 by feel; a caught server bug can surface as a raw 500 (confirmed live: a Prisma unique-constraint violation surfaced as 500, not a clean 409/422 — assert what's actually observed, and flag it as a possible defect rather than normalizing it away).
- Never assert something meaningless (`expect(true).toBe(true)`) — assert on the parsed, typed result.
- Add targeted field assertions (`expect(result.data[0].code).toBe(...)`) only when the test case specifies exact expected values.

## 10. Rules References

- `.claude/rules/automation_rules.md` — general test-data, independence, and code-quality rules (unchanged for API)
- `.claude/skills/generate-code-for-api/SKILL.md` — step-by-step generation flow that applies this file
