# Lifeline Server

An Express and TypeScript API for the Lifeline blood donation preview. It serves pending requests, searches active donor profiles, saves contact messages and can answer general donation questions through Gemini.

## Status

Public requests and donor search require MongoDB. The fictional seed and funding preview routes have been removed. Request workflow and image service functions exist, but the public API listed below does not provide the complete dashboard workflow. Account integration and live external services require separate verification.

[Live API](https://lifeline-server-eta.vercel.app) · [GitHub repository](https://github.com/kaziaurpon/lifeline-server)

## Packages

Express, MongoDB Node.js driver, Zod, TypeScript, tsx, ESLint and Node.js test runner.

## Local setup

Use Node.js 24 and npm.

1. Run `npm ci --legacy-peer-deps`.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` and `MONGODB_DB` for database-backed requests and donor search.
4. Set `GEMINI_API_KEY` if using the guide. It displays a friendly unavailable message when the key is absent.
5. Run `npm run dev`. The default port is 4000.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`.

## API

- `GET /api/health` returns the health response.
- `GET /api/requests` lists pending public request fields.
- `POST /api/requests/search` accepts bloodGroup, district and upazila.
- `POST /api/contact` accepts name, email and message.
- `POST /api/chat` accepts a message.

## Deployment

Vercel recognizes `src/index.ts` and its default Express export. Configure the database and Gemini environment values in the project dashboard. Local file storage is unavailable on Vercel, so contact submissions require MongoDB. The in-memory Gemini usage counter is per instance and is not a distributed quota.

## Data attribution

Bangladesh location data is from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode). See `data/LICENSE-bangladesh-geocode.txt`.

## Unconnected services

The request workflow includes conditional acceptance and status updates. The funding service creates Stripe test sessions and records paid sessions once. The image service uploads avatar bytes to imageBB. These functions are not exposed as API endpoints. Local MongoDB integration passed. Live Atlas, Stripe and imageBB calls have not been tested.

## Local MongoDB integration test

Run `npm run test:integration` from the server directory. The first run downloads a MongoDB binary into the ignored `.cache/mongodb` directory and requires network access. The test starts a temporary local database and checks request transitions, concurrent acceptance, contact persistence, donor search and funding listing.
