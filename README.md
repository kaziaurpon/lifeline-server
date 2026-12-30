# Lifeline · API

**The application service behind Lifeline**, a blood donation network connecting donors and communities across Bangladesh. The API handles donation requests, donor discovery, community funding, user management, and donation guidance.

[Live API health](https://lifeline-server-eta.vercel.app/api/health) · [Live application](https://lifeline-client.vercel.app) · [Client repository](https://github.com/kaziaurpon/lifeline-client)

---

## Capabilities

| Module | Responsibility |
| --- | --- |
| Requests | Browse pending requests, create and manage requests, record donations, and update request status |
| Donor search | Find active donors by blood group, district, and upazila |
| Users | List users and manage roles and account status in the admin workspace |
| Statistics | Supply community totals and request chart data for staff dashboards |
| Funding | List contributions and their total, create Stripe test checkout sessions, and confirm payments |
| Contact | Store messages submitted through the public contact form |
| Donation guide | Return concise, general donation guidance through the Gemini integration |

## Technology

| Area | Packages |
| --- | --- |
| HTTP service | Express |
| Language | TypeScript, Node.js |
| Data | MongoDB driver |
| Validation | Zod |
| Payments | Stripe SDK |
| Identity integration | Jose |
| Development | tsx, ESLint, Node.js test runner |

## Project structure

~~~text
src/
  index.ts              HTTP application and route registration
  lib/                  Shared application utilities
  modules/
    requests/           Request workflows and donor search
    users/              Community user management
    stats/              Dashboard statistics
    funding/            Contribution and checkout flows
    contact/            Contact submissions
    chat/               Donation guide
    images/             Image hosting integration
test/                   Unit and MongoDB integration tests
~~~

## Local development

### Prerequisites

- Node.js 22 and npm
- A MongoDB database
- The [Lifeline client](https://github.com/kaziaurpon/lifeline-client) for the full application experience

### 1. Install and configure

~~~bash
git clone https://github.com/kaziaurpon/lifeline-server.git
cd lifeline-server
npm ci
cp .env.example .env
~~~

Set the values in .env for your local environment. Keep the file out of Git.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection string |
| MONGODB_DB | Database name, for example lifeline |
| BETTER_AUTH_URL | Client origin used by the authentication integration |
| CLIENT_URL | Client origin for funding return URLs |
| STRIPE_SECRET_KEY | Stripe test-mode integration |
| GEMINI_API_KEY | Gemini donation guide integration |
| GEMINI_MODEL | Optional model override for the guide |
| IMGBB_API_KEY | Image hosting integration |
| PORT | Optional local port, defaults to 4000 |

The client and server should use the same MongoDB database. Optional integrations need their corresponding values before those features can be used.

### 2. Start the API

~~~bash
npm run dev
~~~

The local API is available at [http://localhost:4000/api/health](http://localhost:4000/api/health). Run the client in a separate terminal for the full interface.

### 3. Run checks

~~~bash
npm run lint
npm run typecheck
npm test
npm run build
~~~

The optional MongoDB integration suite starts a temporary local database and may download its MongoDB binary on first run.

~~~bash
npm run test:integration
~~~

To run the compiled service locally, use npm start after building.

## API at a glance

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/health | Service health |
| GET | /api/requests | Pending request list |
| POST | /api/requests/search | Find matching donors |
| GET | /api/requests/mine | Current user's requests |
| GET | /api/requests/all | Staff request list |
| GET | /api/users | Community user list |
| GET | /api/stats | Dashboard statistics |
| GET | /api/funding | Paginated contributions and total |
| POST | /api/funding/checkout | Start test checkout |
| POST | /api/contact | Submit a contact message |
| POST | /api/chat | Ask the donation guide |

Private application operations require a signed-in user through the client integration. Available actions depend on the user's role and status.

## Deployment

The API and client are deployed as separate Vercel projects. Configure the server's Production environment with its database and integration values, set CLIENT_URL and BETTER_AUTH_URL to the client origin, and point the client's API_URL to the server origin. Use **main** as the production branch for both projects.

After deployment, check the health endpoint and exercise request, dashboard, and test checkout flows from the client.

---

Made for community care · **Kazi Aurpon**
