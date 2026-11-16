# Project Context

## How to Use This File

This file holds context for the project under test. **The agent should read this file before starting any automation work** so it understands the domain and tech stack correctly.

---

## Application Overview

- **Application name:** VizErp
- **Description:** [Short description of the application]
- **Type:** Web App
- **Test environment URL:** [Staging / https://${module}.${tenant}.${stage}.${domain}] (eg: https://am.tenant1.qa.vizerp.vn/)

## Tech Stack

- **Frontend:** React
- **Backend:** [Node.js / .NET / ...]
- **Database:** PostgreSQL
- **Authentication:** [AWS Cognito ...]

## Key Features & Modules

| Module | Description | Priority |
|--------|-------------|----------|
| Login | Sign-in, 2FA | High |
| Dashboard | Overview page | Medium |
| User Management | User CRUD, permissions | High |
| ... | ... | ... |

## Environment Details

| Environment | URL | Credentials |
|-------------|-----|---------------|
| Staging | https://am.tenant1.qa.vizerp.vn/ | ... |

## Notes

- Add special notes here about business rules, edge cases, or known issues.
