import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  refresh,
  register,
} from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  loginValidator,
  registerValidator,
} from "../validators/auth.validator.js";

const authRouter = Router();

/**
 * Registers authentication endpoints and their middleware.
 * @returns {Router}
 */
export function createAuthRouter() {
  authRouter.post("/register", registerValidator, validate, register);
  authRouter.post("/login", loginValidator, validate, login);
  authRouter.post("/refresh", refresh);
  authRouter.post("/logout", logout);
  authRouter.get("/me", requireAuth, getCurrentUser);
  return authRouter;
}
