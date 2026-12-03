import { Router } from "express"; // Loads Express routing support for order endpoints.
import {
  addOrder, // Imports the handler that creates an order.
  deleteOrder, // Imports the handler that removes an order.
  getOrder, // Imports the handler that reads one order.
  getOrders, // Imports the handler that lists orders.
  updateOrder, // Imports the handler that updates an order.
} from "../controllers/orderController.js"; // Resolves order request handlers.
import { requireAuth, requireRole } from "../middleware/auth.js"; // Loads authentication and role-check middleware.

const router = Router(); // Creates an isolated router for order endpoints.

router.post("/", requireAuth, requireRole("buyer"), addOrder); // Allows authenticated buyers to place orders.
router.get("/", requireAuth, getOrders); // Allows authenticated users to list permitted orders.
router.get("/:id", requireAuth, getOrder); // Allows authenticated users to retrieve permitted order details.
router.put("/:id", requireAuth, requireRole("seller", "admin"), updateOrder); // Allows sellers and admins to update orders.
router.delete("/:id", requireAuth, requireRole("admin"), deleteOrder); // Allows authenticated admins to delete orders.

export default router; // Exports the configured order router.
