import { Router } from "express";
import { chat } from "./controller.js";
export const chatRouter = Router();
chatRouter.post("/", chat);
