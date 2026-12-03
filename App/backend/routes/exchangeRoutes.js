import { Router } from "express"; // Loads Express routing support for exchange endpoints.
import {
  addExchange, // Imports the handler that creates an exchange request.
  deleteExchange, // Imports the handler that removes an exchange request.
  getExchange, // Imports the handler that reads one exchange request.
  getExchanges, // Imports the handler that lists exchange requests.
  updateExchange, // Imports the handler that updates an exchange request.
} from "../controllers/exchangeController.js"; // Resolves exchange request handlers.
import { requireAuth, requireRole } from "../middleware/auth.js"; // Loads authentication and role-check middleware.

const router = Router(); // Creates an isolated router for exchange endpoints.

router.post("/", requireAuth, requireRole("buyer"), addExchange); // Allows authenticated buyers to submit exchange requests.
router.get("/", requireAuth, getExchanges); // Allows authenticated users to list permitted exchanges.
router.get("/:id", requireAuth, getExchange); // Allows authenticated users to retrieve permitted exchange details.
router.put("/:id", requireAuth, requireRole("admin"), updateExchange); // Allows authenticated admins to update exchanges.
router.delete("/:id", requireAuth, requireRole("admin"), deleteExchange); // Allows authenticated admins to delete exchanges.

export default router; // Exports the configured exchange router.
