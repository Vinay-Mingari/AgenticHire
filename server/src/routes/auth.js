import express from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

router.post("/signup", async (req, res, next) => {
  try {
    const input = signupSchema.parse(req.body);
    if (await User.findOne({ email: input.email })) {
      return res.status(409).json({ success: false, error: "Email already registered" });
    }
    const user = await User.create(input);
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || "development-secret", { expiresIn: "7d" });
    res.status(201).json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const input = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await User.findOne({ email: input.email }).select("+password");
    if (!user || !(await user.verifyPassword(input.password))) {
      return res.status(401).json({ success: false, error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || "development-secret", { expiresIn: "7d" });
    res.json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) { next(error); }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
});

export default router;
