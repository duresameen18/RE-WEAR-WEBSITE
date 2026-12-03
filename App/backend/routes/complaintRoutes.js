import { Router } from "express"; // Loads Express routing support for complaint endpoints.
import {
  addComplaint, // Imports the handler that creates a complaint.
  deleteComplaint, // Imports the handler that removes a complaint.
  getComplaint, // Imports the handler that reads one complaint.
  getComplaints, // Imports the handler that lists complaints.
  updateComplaint, // Imports the handler that updates a complaint.
} from "../controllers/complaintController.js"; // Resolves complaint request handlers.
import { requireAuth, requireRole } from "../middleware/auth.js"; // Loads authentication and role-check middleware.

const router = Router(); // Creates an isolated router for complaint endpoints.

router.post("/", requireAuth, requireRole("buyer"), addComplaint); // Allows authenticated buyers to file complaints.
router.get("/", requireAuth, getComplaints); // Allows authenticated users to list permitted complaints.
router.get("/:id", requireAuth, getComplaint); // Allows authenticated users to retrieve permitted complaint details.
router.put("/:id", requireAuth, requireRole("admin"), updateComplaint); // Allows authenticated admins to update complaints.
router.delete("/:id", requireAuth, requireRole("admin"), deleteComplaint); // Allows authenticated admins to delete complaints.

export default router; // Exports the configured complaint router.
