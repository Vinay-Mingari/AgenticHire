import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;
  res.status(mongoConnected ? 200 : 503).json({
    success: mongoConnected,
    data: {
      status: mongoConnected ? "ok" : "degraded",
      services: {
        api: "ok",
        mongodb: mongoConnected ? "ok" : "unavailable",
        qdrant: process.env.QDRANT_URL ? "configured" : "fallback"
      }
    }
  });
});

export default router;
