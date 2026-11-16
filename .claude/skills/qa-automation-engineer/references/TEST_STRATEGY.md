# Test Strategy

## How to Use This File

This file defines the testing strategy for the project. The agent should use it to understand scope, priorities, and approach when generating test cases or automation scripts.

---

## Testing Objectives

- Ensure software quality across test levels
- Catch defects early in the development lifecycle
- Maintain a stable regression suite for CI/CD

## Scope of Testing

| Test Type | In Scope | Tool / Framework |
|-----------|----------|------------------|
| UI Functional Testing | ✅ | Playwright |
| API Testing | ✅ | Playwright / REST Assured / Postman |

## Test Automation Strategy

### Framework Architecture
- **Design Pattern:** Page Object Model (POM)
- **Language:** TypeScript
- **Test Runner:** Playwright Test (`@playwright/test`)
- **Build Tool:** pnpm / npm
- **Reporting:** Allure (`allure-playwright`) / Playwright HTML report

### Automation Scope
- **Smoke tests:** Cover happy paths of main features
- **Regression tests:** Cover all previously passing test cases
- **Data-driven tests:** Use external data sources (Excel, CSV, JSON)

## Test Data Management

- Use random data with prefix + timestamp for traceability
- Keep test data separate from test logic
- Do not hard-code credentials in code

## Execution Plan

| Phase | Description | Trigger |
|-------|-------------|---------|
| Smoke Test | Main happy paths | Every build |
| Regression | Full suite | Before release |
| Integration | API + UI | Daily |

## Test Environment

- Tests run against the Staging environment
- CI/CD pipeline runs in headless mode
- Local debugging runs in headed mode (viewport 1920×1080)
