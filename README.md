# Lifeline Server

Express and TypeScript API for the Lifeline blood donation platform.

Live API: https://lifeline-server-eta.vercel.app
Client: https://lifeline-client.vercel.app

## Key features

- JWT verification with role and status read from the database
- Donation request, user management and statistics routes with server-side permissions
- Donor search, contact messages, Gemini guide and Stripe test funding

## npm packages

express, mongodb, zod, jose, stripe, typescript, tsx, eslint

## Environment variables

Copy `.env.example` and fill in the values. Never commit real secrets.

## Run locally

```
npm install
npm run dev
```
