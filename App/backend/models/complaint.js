import mongoose from "mongoose"; // Loads Mongoose to define and register the complaint schema.

const complaintSchema = new mongoose.Schema({ // Declares the stored complaint fields and constraints.
  id: { type: String, required: true, unique: true }, // Requires a unique public complaint identifier.
  userId: { type: String, required: true }, // Requires the identifier of the reporting user.
  userName: { type: String, required: true }, // Requires the reporter's display name.
  subject: { type: String, required: true }, // Requires the complaint subject.
  details: { type: String, required: true }, // Requires the complaint details.
  status: { type: String, default: "open" }, // Defaults new complaints to the open state.
  createdAt: { type: String, required: true }, // Requires the complaint creation timestamp.
}); // Completes the complaint schema definition.

export default mongoose.model("Complaint", complaintSchema); // Registers and exports the complaint model.
