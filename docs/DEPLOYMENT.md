# Deployment guide

Ei build ekhono preview. Real login, permission enforcement, payment ebong image upload integration baki ache. Ei kaj shesh o test na howa porjonto real donor ba patient data diye live korben na.

## Local preview

1. Terminal-e `cd server` diye `npm ci --legacy-peer-deps` chalate hobe.
2. `.env.example` copy kore `.env` banan. `npm run dev` chalun.
3. Arekti terminal-e `cd client` diye `npm ci --legacy-peer-deps` chalun.
4. `.env.example` copy kore `.env.local` banan. API_URL hobe http://localhost:4000.
5. `npm run dev` chalun. Browser-e http://localhost:3000 khulun.
6. Login page theke demo workspace khulbe. Demo data browser-e thake.

## GitHub and Vercel

1. GitHub-e duita alada repository toiri korun, client ebong server-er jonno.
2. Duita local repository nijer GitHub repository-te push korun.
3. MongoDB Atlas-e project o database deployment toiri korun. Connection details nijer environment-e rakhun.
4. Vercel-e Add New Project theke server repository import korun. Express detect hole deploy korun. Project environment variables-e MONGODB_URI, MONGODB_DB ebong proyojone GEMINI_API_KEY din.
5. Server URL-er `/api/health` khule response dekhun.
6. Vercel-e client repository alada project hisebe import korun. API_URL-e server origin din. Contact phone thakle NEXT_PUBLIC_CONTACT_PHONE din.
7. Client deploy kore homepage, search, contact ebong route reload check korun.

## Remaining integrations

BetterAuth, real role enforcement, Stripe test checkout, imageBB upload and real demo accounts are not connected. Complete and verify these before production deployment. No live deployment or GitHub repositories were created in this session.

Official references

- https://vercel.com/docs/frameworks/backend/express
- https://vercel.com/docs/git
- https://www.mongodb.com/docs/get-started/
