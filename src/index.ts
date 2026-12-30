import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { ZodError } from "zod";
import { requestsRouter } from "./modules/requests/route.js";
import { contactRouter } from "./modules/contact/route.js";
import { chatRouter } from "./modules/chat/route.js";
import { fundingRouter } from "./modules/funding/route.js";
import { privateRequestsRouter } from "./modules/requests/private.js";
import { usersRouter } from "./modules/users/route.js";
import { statsRouter } from "./modules/stats/route.js";
import { requireUser } from "./lib/auth.js";
export const app = express();
app.use(express.json({ limit: "32kb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/me", requireUser, (_req, res) => res.json(res.locals.user));
app.use("/api/users", usersRouter);
app.use("/api/stats", statsRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/requests", privateRequestsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/chat", chatRouter);
app.use("/api/funding", fundingRouter);
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  void _next;
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Please check the submitted fields." });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});
if (!process.env.VERCEL)
  app.listen(Number(process.env.PORT || 4000), () =>
    console.log("Lifeline API listening on port " + (process.env.PORT || 4000)),
  );
export default app;
