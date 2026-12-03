import { Router } from "express"; // Loads Express routing support for user endpoints.
import {
  addUser, // Imports the handler that creates a user account.
  changePassword, // Imports the handler that changes the current user's password.
  deleteUser, // Imports the handler that removes a user account.
  getCurrentUser, // Imports the handler that returns the current account.
  getUser, // Imports the handler that reads one user account.
  getUsers, // Imports the handler that lists user accounts.
  loginUser, // Imports the handler that authenticates a user.
  logoutUser, // Imports the handler that signs out a user.
  updateUser, // Imports the handler that updates a user account.
} from "../controllers/userController.js"; // Resolves user request handlers.
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js"; // Loads the authentication and role-check middleware.

const router = Router(); // Creates an isolated router for user endpoints.

router.post("/", addUser); // Allows a visitor to register an account.
router.post("/login", loginUser); // Accepts account credentials for sign-in.
router.get("/me", requireAuth, getCurrentUser); // Returns the authenticated account.
router.post("/logout", optionalAuth, logoutUser); // Signs out a valid session when one is present.
router.post("/change-password", requireAuth, changePassword); // Changes the password and revokes existing sessions.
router.get("/", requireAuth, requireRole("admin"), getUsers); // Restricts the user listing to admins.
router.get("/:id", requireAuth, getUser); // Returns an account subject to handler-level access checks.
router.put("/:id", requireAuth, updateUser); // Updates an account subject to handler-level access checks.
router.delete("/:id", requireAuth, requireRole("admin"), deleteUser); // Restricts account deletion to admins.

export default router; // Exports the configured user router.
