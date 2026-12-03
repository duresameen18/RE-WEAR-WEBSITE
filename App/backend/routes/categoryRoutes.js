import { Router } from "express"; // Loads Express routing support for category endpoints.
import {
  addCategory, // Imports the handler that creates a category.
  deleteCategory, // Imports the handler that removes a category.
  getCategories, // Imports the handler that lists categories.
  getCategory, // Imports the handler that reads one category.
  updateCategory, // Imports the handler that updates a category.
} from "../controllers/categoryController.js"; // Resolves category request handlers.
import { requireAuth, requireRole } from "../middleware/auth.js"; // Loads authentication and role-check middleware.

const router = Router(); // Creates an isolated router for category endpoints.

router.post("/", requireAuth, requireRole("admin"), addCategory); // Allows authenticated admins to create categories.
router.get("/", getCategories); // Allows clients to list categories.
router.get("/:id", getCategory); // Allows clients to retrieve one category.
router.put("/:id", requireAuth, requireRole("admin"), updateCategory); // Allows authenticated admins to update categories.
router.delete("/:id", requireAuth, requireRole("admin"), deleteCategory); // Allows authenticated admins to delete categories.

export default router; // Exports the configured category router.
