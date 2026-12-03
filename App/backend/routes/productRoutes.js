import { Router } from "express"; // Loads Express routing support for product endpoints.
import {
  addProduct, // Imports the handler that creates a product.
  deleteProduct, // Imports the handler that removes a product.
  getProduct, // Imports the handler that reads one product.
  getProducts, // Imports the handler that lists products.
  updateProduct, // Imports the handler that updates a product.
} from "../controllers/productController.js"; // Resolves product request handlers.
import { requireAuth, requireRole } from "../middleware/auth.js"; // Loads authentication and role-check middleware.

const router = Router(); // Creates an isolated router for product endpoints.

router.post("/", requireAuth, requireRole("seller"), addProduct); // Allows authenticated sellers to create products.
router.get("/", getProducts); // Allows clients to list products.
router.get("/:id", getProduct); // Allows clients to retrieve one product.
router.put("/:id", requireAuth, requireRole("seller", "admin"), updateProduct); // Allows sellers and admins to update products.
router.delete("/:id", requireAuth, requireRole("seller", "admin"), deleteProduct); // Allows sellers and admins to delete products.

export default router; // Exports the configured product router.
