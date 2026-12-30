import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { database } from "./database.js";

let keys: ReturnType<typeof createRemoteJWKSet> | undefined;

// Checks the token, then reads role and status fresh from the database.
export const requireUser: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  const url = process.env.BETTER_AUTH_URL;
  if (!url) return next(new Error("BETTER_AUTH_URL is not configured"));
  if (!token) return void res.status(401).json({ error: "Please log in." });
  let id: string;
  try {
    keys ??= createRemoteJWKSet(new URL("/api/auth/jwks", url));
    const { payload } = await jwtVerify(token, keys, { issuer: url, audience: url });
    id = String(payload.sub);
  } catch {
    return void res.status(401).json({ error: "Please log in again." });
  }
  try {
    const user = ObjectId.isValid(id)
      ? await (await database()).collection("users").findOne(
          { _id: new ObjectId(id) },
          { projection: { _id: 0, name: 1, email: 1, role: 1, status: 1 } },
        )
      : null;
    if (!user) return void res.status(401).json({ error: "Account not found." });
    res.locals.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
