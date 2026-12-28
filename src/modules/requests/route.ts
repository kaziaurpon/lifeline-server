import { Router } from "express";
import { list, search } from "./controller.js";
export const requestsRouter = Router();
requestsRouter.get("/", list);
requestsRouter.post("/search", search);
