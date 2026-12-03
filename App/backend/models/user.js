import mongoose from "mongoose"; // Loads Mongoose to define and register the user schema.

const userSchema = new mongoose.Schema({ // Declares account fields and their persistence rules.
  id: { type: String, required: true, unique: true }, // Requires a unique public user identifier.
  name: { type: String, required: true }, // Requires the user's display name.
  email: { type: String, required: true, unique: true }, // Requires an email and prevents duplicate accounts.
  phone: { type: String, default: "" }, // Stores an optional contact phone number.
  shopName: { type: String, default: "" }, // Stores an optional seller shop name.
  passwordHash: { type: String, required: true, select: false }, // Stores the password hash and excludes it from default queries.
  role: { type: String, enum: ["buyer", "seller", "admin"], required: true }, // Restricts the account to supported roles.
  tokenVersion: { type: Number, default: 0 }, // Tracks token revocations using a version counter.
  status: { type: String, default: "active" }, // Defaults new accounts to active status.
  moderationReason: { type: String, default: "" }, // Stores an optional moderation explanation.
}); // Completes the user schema definition.

export default mongoose.model("User", userSchema); // Registers and exports the user model.
