import { Router } from "express";
import { createAuthRouter } from "./auth.routes.js";
import { createChatRouter } from "./chat.routes.js";

const apiRouter = Router();
apiRouter.use("/auth", createAuthRouter());
apiRouter.use("/chat", createChatRouter());

export default apiRouter;
