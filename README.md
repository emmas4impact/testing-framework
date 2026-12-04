# Real Estate API Test Framework

This TypeScript and Playwright framework tests the Real Estate microservices from a local checkout or the [GitHub repository](https://github.com/emmas4impact/Realestate-backend). Both use the same service helpers, contracts, and specs. Locally, use the `Realestate-backend` checkout beside this framework.

`playwright.config.ts` defines the API and browser projects. API projects discover specs under `tests/api/` and receive the API URL and credentials. Browser projects discover specs outside `tests/api/` and use their own browser settings. The npm scripts select the API projects to run.

## Design

The framework uses the **Service Client pattern with test-scoped fixtures**. Each service client owns its HTTP operations, so a route or transport change has one place to update. Clients return Playwright responses so a spec can assert on success and error status codes. The specs follow Arrange–Act–Assert. Fixtures arrange scenario prerequisites on demand, service clients perform the action, and specs assert the business outcome. Fixtures remove test records in reverse creation order after each test. [Playwright API testing](https://playwright.dev/docs/api-testing) · [Playwright fixtures](https://playwright.dev/docs/test-fixtures)

| Location | Responsibility |
| --- | --- |
| `tests/api/` | Smoke, integration, end-to-end, regression, direct service, and latency specs |
| `helpers/` | One helper module per service, plus shared HTTP collection operations |
| `fixtures/api.fixture.ts` | Named service helper fixtures, request routing, scenario setup, and cleanup |
| `schemas/` | Zod validation for request and response fields exercised by the suite |
| `config/` | Gateway URL, API key, and latency budget from the environment |
| `test_data/` | Synthetic property, price, inventory, and customer data |
| `utils/` | Shared assertion, cleanup, and timing helpers |
| `reports/` | Generated Playwright HTML reports and execution artifacts |
| `.github/workflows/playwright.yml` | GitHub Actions checkout, backend startup, test execution, and report upload |

To add coverage for an endpoint, add its operation to the relevant service helper and its contract to `schemas/` when needed. Import `test` from `fixtures/api.fixture.ts` and destructure the helper you need, such as `listingHelper` or `userHelper`. Use `expectJson` to assert the HTTP status and parse the response, then assert the scenario-specific behavior in the spec. Use `createResource` for records that need cleanup. For a test with an intentionally malformed payload, use Playwright’s `request` fixture and assert the resulting error response.

### Shared helpers

- [`expectStatus` and `expectJson`](utils/assertions.ts) check HTTP status and validate JSON responses with endpoint-specific errors.
- [`runCleanup`](utils/cleanup.ts) runs teardown callbacks in reverse order and reports failures after attempting every callback. The `createResource` fixture registers the callbacks.
- [`measureDuration`](utils/timing.ts) measures an async operation and returns its result and elapsed milliseconds. The listings performance test uses it for the latency check.

## Test one service

Use the same named helper in any API project. For example, destructure `listingHelper` to call `listingHelper.list()`. The `services` project routes each helper to its service port. The other API projects route the helpers through the platform gateway. The fixture owns the request contexts and their cleanup.

With Docker Desktop running and the backend `.env` configured for PostgreSQL, start listings and inventory from the framework root. Compose starts property and pricing as dependencies. Run the tests once the health request succeeds.

```bash
(cd ../Realestate-backend && docker compose --env-file .env --env-file IMAGE_VERSION up -d --build listings-service inventory-service)
curl --fail --silent --show-error http://127.0.0.1:5001/health
npm run test:api:service -- --grep @listings
```

If the test reports `ECONNREFUSED`, check the health URL and the backend’s published port. Use the URL overrides below for remapped ports, including `INVENTORY_API_BASE_URL` for the CRUD fixture. Point the listings, inventory, property, and pricing clients at services in the same test stack. Set `POSTGRES_PORT` in the backend `.env` to a free port if another local PostgreSQL instance already uses `5432`.

Save per-machine overrides in `.env.local` at the framework root. For example, set `INVENTORY_API_BASE_URL=http://127.0.0.1:55005` when the test stack publishes inventory on `55005`. Shell environment variables take precedence, and Git ignores `.env.local`.

| Service | Tag | Default port | URL override |
| --- | --- | --- | --- |
| Listings | `@listings` | `5001` | `LISTINGS_API_BASE_URL` |
| Users | `@users` | `5002` | `USERS_API_BASE_URL` |
| Tenants | `@tenants` | `5003` | `TENANTS_API_BASE_URL` |
| Property | `@property` | `5004` | `PROPERTY_API_BASE_URL` |
| Inventory | `@inventory` | `5005` | `INVENTORY_API_BASE_URL` |
| Pricing | `@price` | `5006` | `PRICE_API_BASE_URL` |
| Search | `@search` | `5007` | `SEARCH_API_BASE_URL` |
| Platform | `@platform` | `5010` | `PLATFORM_API_BASE_URL` |

Each service has a direct health check. Listings also checks pagination and the rental listing CRUD lifecycle, using property, inventory, and pricing fixtures. Users checks that the current-user endpoint requires a session.

Run `npm run report:api` as a separate command to open the latest report.

## Run against your local checkout

From the framework root, the sibling `../Realestate-backend` points to your current backend checkout. Create its `.env` from `.env.example` if needed and set `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` for a test database. Start the services used by the gateway suite.

```bash
(cd ../Realestate-backend && docker compose --env-file .env --env-file IMAGE_VERSION up -d --build \
  platform-service listings-service inventory-service users-service tenants-service)
```

From the framework checkout, run the gateway suite once the target is ready.

```bash
npm ci
npm run typecheck
npm run test:api
npm run report:api
```

The full API run also needs users on `5002`, tenants on `5003`, and search on `5007`. Start all services in the same Compose project with the same environment and port mappings you used for the gateway. With the default project and ports, run these commands from the framework root.

```bash
(cd ../Realestate-backend && docker compose --env-file .env --env-file IMAGE_VERSION up -d --build --wait)
npx playwright test tests/api
```

| Command | Scope |
| --- | --- |
| `npm run test:api:smoke` | Gateway health |
| `npm run test:api:integration` | Gateway, listings service, and PostgreSQL |
| `npm run test:api:e2e` | Rent and sale journeys from a seeded property and signed-in customer through tenant creation and inventory consumption |
| `npm run test:api:regression` | Pagination bounds |
| `npm run test:api:service` | All direct service checks. Add `-- --grep @listings` to select one service |
| `npm run test:api:performance` | Single-request listings latency |

`API_BASE_URL` defaults to `http://127.0.0.1:5010`. Set `MICROSERVICES_API_KEY` or `BG_API_Key` if this target requires a `bg-api-key` header. Set `API_LATENCY_BUDGET_MS` to override the default 1,500 ms single-request budget.

Run the end-to-end suite against a disposable test database. The property fixture seeds and verifies inventory and pricing before each scenario. The test publishes the listing, registers and signs in a synthetic customer, and checks tenancy and availability. Teardown revokes the customer session and removes the tenant, listing, price, inventory, and property. Synthetic user accounts remain until the test database is reset because the users API has no delete endpoint.

## Run in GitHub Actions

GitHub Actions checks out the pinned backend commit and starts the Compose stack. It runs the backend’s Vitest suite and the same Playwright functional and direct service projects. Update the checkout ref in the workflow when validating a newer backend revision. `npm run report:api` opens `reports/api/html/index.html`.
