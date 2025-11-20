import express from "express";
import {
  createLink,
  getLinks,
  getStats,
  deleteLink
} from "../controllers/linksController.js";

const router = express.Router();

router.post("/", createLink);
router.get("/", getLinks);
router.get("/:code", getStats);
router.delete("/:code", deleteLink);

export default router;
