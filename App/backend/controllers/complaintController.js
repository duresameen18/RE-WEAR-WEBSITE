import mongoose from "mongoose"; // Loads Mongoose validation errors for API response handling.
import Complaint from "../models/complaint.js"; // Loads the complaint model for database operations.

export async function addComplaint(req, res) { // Creates a complaint associated with the authenticated user.
  try { // Attempts complaint creation and response handling.
    return res.status(201).json(await Complaint.create({ // Persists the submitted complaint and returns it as created.
      ...req.body, // Copies complaint details from the request body.
      userId: req.user.id, // Associates the complaint with the authenticated account.
      userName: req.user.name, // Captures the authenticated user's display name.
    })); // Completes complaint persistence and the created response.
  } catch (error) { // Handles validation and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects invalid complaint fields.
      return res.status(400).json({ message: error.message }); // Returns validation details to the client.
    } // Ends validation-error handling.
    console.error("Could not save complaint:", error.message); // Logs an unexpected complaint persistence failure.
    return res.status(500).json({ message: "The complaint could not be saved." }); // Returns a generic server error.
  } // Completes complaint creation error handling.
} // Completes the complaint creation handler.

export async function getComplaints(req, res) { // Lists complaints visible to the authenticated user.
  try { // Attempts to select and return matching complaints.
    const filter = req.user.role === "admin" // Allows administrators to optionally filter by a user identifier.
      ? (req.query.userId ? { userId: req.query.userId } : {}) // Applies the requested user filter or selects all complaints.
      : { userId: req.user.id }; // Restricts other users to their own complaints.
    return res.json(await Complaint.find(filter)); // Returns complaints matching the access-aware filter.
  } catch (error) { // Handles database read failures.
    console.error("Could not load complaints:", error.message); // Logs the complaint query failure.
    return res.status(500).json({ message: "Complaints could not be loaded." }); // Returns a generic server error.
  } // Completes complaint-list error handling.
} // Completes the complaint listing handler.

export async function getComplaint(req, res) { // Retrieves a complaint after checking visibility.
  try { // Attempts complaint lookup and access verification.
    const complaint = await Complaint.findOne({ id: req.params.id }); // Looks up the complaint by its public identifier.
    if (!complaint) return res.status(404).json({ message: "Complaint not found." }); // Returns not found when no complaint matches.
    if (req.user.role !== "admin" && complaint.userId !== req.user.id) { // Denies non-admin users access to someone else's complaint.
      return res.status(403).json({ message: "You do not have permission to view this complaint." }); // Returns a forbidden response.
    } // Ends complaint access validation.
    return res.json(complaint); // Returns the complaint to an authorized requester.
  } catch (error) { // Handles database lookup failures.
    console.error("Could not load complaint:", error.message); // Logs the complaint lookup failure.
    return res.status(500).json({ message: "The complaint could not be loaded." }); // Returns a generic server error.
  } // Completes complaint lookup error handling.
} // Completes the complaint retrieval handler.

export async function updateComplaint(req, res) { // Updates the complaint status.
  const updates = { status: req.body.status }; // Limits changes to the status submitted by the caller.
  try { // Attempts a validated complaint update.
    const complaint = await Complaint.findOneAndUpdate( // Locates and updates a complaint by its public identifier.
      { id: req.params.id }, // Selects the complaint requested by the route.
      updates, // Applies the permitted status change.
      { returnDocument: "after", runValidators: true }, // Returns the updated document and validates the new value.
    ); // Completes the complaint update query.
    if (!complaint) return res.status(404).json({ message: "Complaint not found." }); // Returns not found when no complaint matched.
    return res.json(complaint); // Returns the updated complaint.
  } catch (error) { // Handles validation and database errors.
    if (error instanceof mongoose.Error.ValidationError) { // Detects an invalid status value.
      return res.status(400).json({ message: error.message }); // Returns validation details to the client.
    } // Ends validation-error handling.
    console.error("Could not update complaint:", error.message); // Logs an unexpected complaint update failure.
    return res.status(500).json({ message: "The complaint could not be updated." }); // Returns a generic server error.
  } // Completes complaint update error handling.
} // Completes the complaint update handler.

export async function deleteComplaint(req, res) { // Deletes the complaint matching the route identifier.
  try { // Attempts complaint lookup and deletion.
    const complaint = await Complaint.findOneAndDelete({ id: req.params.id }); // Removes the requested complaint from storage.
    if (!complaint) return res.status(404).json({ message: "Complaint not found." }); // Returns not found when no complaint matched.
    return res.json({ message: "Complaint deleted successfully." }); // Confirms successful complaint deletion.
  } catch (error) { // Handles database deletion failures.
    console.error("Could not delete complaint:", error.message); // Logs the complaint deletion failure.
    return res.status(500).json({ message: "The complaint could not be deleted." }); // Returns a generic server error.
  } // Completes complaint deletion error handling.
} // Completes the complaint deletion handler.
