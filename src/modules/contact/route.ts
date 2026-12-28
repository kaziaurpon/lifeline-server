import { Router } from "express";
import { contact } from "./controller.js";
export const contactRouter = Router();
contactRouter.post("/", contact);
