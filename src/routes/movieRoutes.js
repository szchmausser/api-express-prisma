/* ============================================
   MOVIE ROUTES (Placeholder)
   ============================================ */

import express from "express";

const router = express.Router();

// TODO: Implement actual movie routes
router.get("/hello", (req, res) => {
  res.json({ message: "Hello World!" });
});

export default router;
